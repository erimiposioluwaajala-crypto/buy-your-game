import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import type {
  ContactMessageRecord,
  ContactMessageStatus,
  CustomerProfile,
  EnquiryRecord,
  EnquiryStatus,
  NotificationResult,
  QuotationRecord,
  QuotationStatus,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types/corporate';
import { DEFAULT_SERVICES, DEFAULT_SITE_SETTINGS, DEFAULT_TESTIMONIALS } from '../data/defaults';
import {
  FIELD_LIMITS,
  generateReferenceNumber,
  normalizeEmail,
  sanitizeText,
} from '../utils/validation';

export async function checkIsAdminUser(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (!uid || !emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function fetchPublicCorporateContent(): Promise<{
  settings: SiteSettings;
  services: ServiceItem[];
  testimonials: TestimonialItem[];
}> {
  let settings = DEFAULT_SITE_SETTINGS;
  let services = DEFAULT_SERVICES;
  let testimonials = DEFAULT_TESTIMONIALS;

  try {
    const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (settingsSnap.exists()) {
      settings = { ...DEFAULT_SITE_SETTINGS, ...(settingsSnap.data() as Partial<SiteSettings>) };
    }
  } catch (error) {
    console.warn('Using default site settings:', error);
  }

  try {
    const servicesQuery = query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(50));
    const servicesSnap = await getDocs(servicesQuery);
    if (!servicesSnap.empty) {
      services = servicesSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ServiceItem, 'id'>),
      }));
    }
  } catch (error) {
    console.warn('Using default services:', error);
  }

  try {
    const testimonialsQuery = query(collection(db, 'testimonials'), limit(20));
    const testimonialsSnap = await getDocs(testimonialsQuery);
    if (!testimonialsSnap.empty) {
      testimonials = testimonialsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<TestimonialItem, 'id'>),
      }));
    }
  } catch (error) {
    console.warn('Using default testimonials:', error);
  }

  return { settings, services, testimonials };
}

export async function ensureCustomerProfile(params: {
  uid: string;
  fullName: string;
  email: string;
}): Promise<CustomerProfile> {
  const path = `customers/${params.uid}`;
  const docRef = doc(db, 'customers', params.uid);
  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      return existingSnap.data() as CustomerProfile;
    }
    const profile: CustomerProfile = {
      uid: params.uid,
      fullName: sanitizeText(params.fullName || 'Customer', FIELD_LIMITS.fullName.max),
      email: normalizeEmail(params.email),
      phone: '',
      companyName: '',
      country: '',
      role: 'customer',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(docRef, profile);
    const createdSnap = await getDoc(docRef);
    return createdSnap.exists() ? (createdSnap.data() as CustomerProfile) : profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateCustomerProfile(
  uid: string,
  updates: {
    fullName: string;
    phone: string;
    companyName: string;
    country: string;
  }
): Promise<void> {
  const path = `customers/${uid}`;
  try {
    await updateDoc(doc(db, 'customers', uid), {
      fullName: sanitizeText(updates.fullName, FIELD_LIMITS.fullName.max),
      phone: sanitizeText(updates.phone, FIELD_LIMITS.phone.max),
      companyName: sanitizeText(updates.companyName, FIELD_LIMITS.companyName.max),
      country: sanitizeText(updates.country, FIELD_LIMITS.country.max),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function uploadAttachmentFile(file: File): Promise<{
  attachmentName: string;
  attachmentUrl: string;
  attachmentSize: number;
}> {
  if (file.size > FIELD_LIMITS.attachmentMaxBytes) {
    throw new Error('Attachment size must not exceed 5 MB.');
  }
  const contentBase64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });

  const response = await fetch('/api/attachments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      contentBase64,
    }),
  });

  const payload = (await response.json()) as {
    attachmentName?: string;
    attachmentUrl?: string;
    attachmentSize?: number;
    error?: string;
  };
  if (!response.ok || !payload.attachmentUrl) {
    throw new Error(payload.error || 'Attachment upload failed.');
  }
  return {
    attachmentName: payload.attachmentName || file.name,
    attachmentUrl: payload.attachmentUrl,
    attachmentSize: payload.attachmentSize || file.size,
  };
}

export async function dispatchNotification(params: {
  type: 'enquiry' | 'quotation' | 'contact' | 'admin-response';
  recipientEmail: string;
  recipientName: string;
  referenceNumber?: string;
  subject: string;
  summary: string;
  adminEmail: string;
  companyName: string;
}): Promise<NotificationResult> {
  try {
    const res = await fetch('/api/notify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      return {
        ok: false,
        deliveryMode: 'in-app-recorded',
        customerAcknowledgementSent: false,
        adminNotified: true,
        acknowledgementPreview: '',
      };
    }
    return (await res.json()) as NotificationResult;
  } catch {
    return {
      ok: false,
      deliveryMode: 'in-app-recorded',
      customerAcknowledgementSent: false,
      adminNotified: true,
      acknowledgementPreview: '',
    };
  }
}

export async function submitEnquiry(params: {
  customerUid: string | null;
  fullName: string;
  companyName: string;
  email: string;
  phone: string;
  country: string;
  subject: string;
  serviceRequired: string;
  budget: string;
  message: string;
  attachment?: {
    attachmentName: string;
    attachmentUrl: string;
    attachmentSize: number;
  } | null;
  adminEmail: string;
  corporateName: string;
}): Promise<{ id: string; referenceNumber: string; notification: NotificationResult }> {
  const enquiryId = `enq_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const referenceNumber = generateReferenceNumber('ENQ');
  const path = `enquiries/${enquiryId}`;
  const cleanEmail = normalizeEmail(params.email);

  try {
    await setDoc(doc(db, 'enquiries', enquiryId), {
      referenceNumber,
      customerUid: params.customerUid || null,
      fullName: sanitizeText(params.fullName, FIELD_LIMITS.fullName.max),
      companyName: sanitizeText(params.companyName, FIELD_LIMITS.companyName.max),
      email: cleanEmail,
      phone: sanitizeText(params.phone, FIELD_LIMITS.phone.max),
      country: sanitizeText(params.country, FIELD_LIMITS.country.max),
      subject: sanitizeText(params.subject, FIELD_LIMITS.subject.max),
      serviceRequired: sanitizeText(params.serviceRequired, FIELD_LIMITS.serviceRequired.max),
      budget: sanitizeText(params.budget, FIELD_LIMITS.budget.max),
      message: sanitizeText(params.message, FIELD_LIMITS.message.max),
      attachmentName: params.attachment?.attachmentName || '',
      attachmentUrl: params.attachment?.attachmentUrl || '',
      attachmentSize: params.attachment?.attachmentSize || 0,
      status: 'New' as EnquiryStatus,
      adminResponse: '',
      respondedBy: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const notification = await dispatchNotification({
    type: 'enquiry',
    recipientEmail: cleanEmail,
    recipientName: params.fullName.trim(),
    referenceNumber,
    subject: params.subject.trim(),
    summary: params.message.trim(),
    adminEmail: params.adminEmail,
    companyName: params.corporateName,
  });

  return { id: enquiryId, referenceNumber, notification };
}

export async function submitQuotation(params: {
  customerUid: string | null;
  customerName: string;
  email: string;
  phone: string;
  serviceRequired: string;
  quantity: string;
  budget: string;
  projectDescription: string;
  additionalRequirements: string;
  adminEmail: string;
  corporateName: string;
}): Promise<{ id: string; referenceNumber: string; notification: NotificationResult }> {
  const quotationId = `quo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const referenceNumber = generateReferenceNumber('QUO');
  const path = `quotations/${quotationId}`;
  const cleanEmail = normalizeEmail(params.email);

  try {
    await setDoc(doc(db, 'quotations', quotationId), {
      referenceNumber,
      customerUid: params.customerUid || null,
      customerName: sanitizeText(params.customerName, FIELD_LIMITS.fullName.max),
      email: cleanEmail,
      phone: sanitizeText(params.phone, FIELD_LIMITS.phone.max),
      serviceRequired: sanitizeText(params.serviceRequired, FIELD_LIMITS.serviceRequired.max),
      quantity: sanitizeText(params.quantity, FIELD_LIMITS.quantity.max),
      budget: sanitizeText(params.budget, FIELD_LIMITS.budget.max),
      projectDescription: sanitizeText(params.projectDescription, FIELD_LIMITS.projectDescription.max),
      additionalRequirements: sanitizeText(
        params.additionalRequirements,
        FIELD_LIMITS.additionalRequirements.max
      ),
      status: 'New' as QuotationStatus,
      quotedAmount: '',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const notification = await dispatchNotification({
    type: 'quotation',
    recipientEmail: cleanEmail,
    recipientName: params.customerName.trim(),
    referenceNumber,
    subject: `Quotation Request: ${params.serviceRequired}`,
    summary: params.projectDescription.trim(),
    adminEmail: params.adminEmail,
    companyName: params.corporateName,
  });

  return { id: quotationId, referenceNumber, notification };
}

export async function submitContactMessage(params: {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  adminEmail: string;
  corporateName: string;
}): Promise<{ id: string; notification: NotificationResult }> {
  const messageId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `contactMessages/${messageId}`;
  const cleanEmail = normalizeEmail(params.email);

  try {
    await setDoc(doc(db, 'contactMessages', messageId), {
      fullName: sanitizeText(params.fullName, FIELD_LIMITS.fullName.max),
      email: cleanEmail,
      phone: sanitizeText(params.phone, FIELD_LIMITS.phone.max),
      subject: sanitizeText(params.subject, FIELD_LIMITS.contactSubject.max),
      message: sanitizeText(params.message, FIELD_LIMITS.contactMessage.max),
      status: 'Unread' as ContactMessageStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  const notification = await dispatchNotification({
    type: 'contact',
    recipientEmail: cleanEmail,
    recipientName: params.fullName.trim(),
    subject: params.subject.trim(),
    summary: params.message.trim(),
    adminEmail: params.adminEmail,
    companyName: params.corporateName,
  });

  return { id: messageId, notification };
}

export async function fetchCustomerSubmissions(
  uid: string,
  email: string
): Promise<{ enquiries: EnquiryRecord[]; quotations: QuotationRecord[] }> {
  const cleanEmail = normalizeEmail(email);
  const enquiryMap: Record<string, EnquiryRecord> = {};
  const quotationMap: Record<string, QuotationRecord> = {};

  try {
    const byUidSnap = await getDocs(
      query(collection(db, 'enquiries'), where('customerUid', '==', uid), limit(50))
    );
    for (const d of byUidSnap.docs) {
      enquiryMap[d.id] = { id: d.id, ...(d.data() as Omit<EnquiryRecord, 'id'>) };
    }
    if (cleanEmail) {
      const byEmailSnap = await getDocs(
        query(collection(db, 'enquiries'), where('email', '==', cleanEmail), limit(50))
      );
      for (const d of byEmailSnap.docs) {
        enquiryMap[d.id] = { id: d.id, ...(d.data() as Omit<EnquiryRecord, 'id'>) };
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }

  try {
    const qUidSnap = await getDocs(
      query(collection(db, 'quotations'), where('customerUid', '==', uid), limit(50))
    );
    for (const d of qUidSnap.docs) {
      quotationMap[d.id] = { id: d.id, ...(d.data() as Omit<QuotationRecord, 'id'>) };
    }
    if (cleanEmail) {
      const qEmailSnap = await getDocs(
        query(collection(db, 'quotations'), where('email', '==', cleanEmail), limit(50))
      );
      for (const d of qEmailSnap.docs) {
        quotationMap[d.id] = { id: d.id, ...(d.data() as Omit<QuotationRecord, 'id'>) };
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'quotations');
  }

  return {
    enquiries: Object.values(enquiryMap),
    quotations: Object.values(quotationMap),
  };
}

// ---------------------------------------------------------------------------
// Admin Real-Time Subscriptions & Mutations
// ---------------------------------------------------------------------------
export function subscribeAdminEnquiries(
  onData: (items: EnquiryRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryRecord, 'id'>) })));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'enquiries')
  );
}

export function subscribeAdminQuotations(
  onData: (items: QuotationRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'quotations'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<QuotationRecord, 'id'>) })));
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'quotations')
  );
}

export function subscribeAdminContactMessages(
  onData: (items: ContactMessageRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'contactMessages'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessageRecord, 'id'>) }))
      );
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'contactMessages')
  );
}

export async function fetchAllCustomersAdmin(): Promise<CustomerProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'customers'), limit(100)));
    return snap.docs.map((d) => d.data() as CustomerProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'customers');
  }
}

export async function updateEnquiryAdmin(params: {
  enquiry: EnquiryRecord;
  status: EnquiryStatus;
  adminResponse: string;
  respondedBy: string;
  adminEmail: string;
  corporateName: string;
}): Promise<NotificationResult | null> {
  const path = `enquiries/${params.enquiry.id}`;
  try {
    await updateDoc(doc(db, 'enquiries', params.enquiry.id), {
      status: params.status,
      adminResponse: sanitizeText(params.adminResponse, 4000),
      respondedBy: sanitizeText(params.respondedBy, 150),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  if (params.adminResponse.trim()) {
    return dispatchNotification({
      type: 'admin-response',
      recipientEmail: params.enquiry.email,
      recipientName: params.enquiry.fullName,
      referenceNumber: params.enquiry.referenceNumber,
      subject: params.enquiry.subject,
      summary: params.adminResponse.trim(),
      adminEmail: params.adminEmail,
      companyName: params.corporateName,
    });
  }
  return null;
}

export async function updateQuotationAdmin(params: {
  quotation: QuotationRecord;
  status: QuotationStatus;
  quotedAmount: string;
  adminNotes: string;
  adminEmail: string;
  corporateName: string;
}): Promise<NotificationResult | null> {
  const path = `quotations/${params.quotation.id}`;
  try {
    await updateDoc(doc(db, 'quotations', params.quotation.id), {
      status: params.status,
      quotedAmount: sanitizeText(params.quotedAmount, 100),
      adminNotes: sanitizeText(params.adminNotes, 3000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  if (params.quotedAmount.trim() || params.adminNotes.trim()) {
    return dispatchNotification({
      type: 'admin-response',
      recipientEmail: params.quotation.email,
      recipientName: params.quotation.customerName,
      referenceNumber: params.quotation.referenceNumber,
      subject: `Quotation Update — ${params.quotation.serviceRequired}`,
      summary: `Status: ${params.status}. Quoted Amount: ${params.quotedAmount || 'Pending'}. ${params.adminNotes}`,
      adminEmail: params.adminEmail,
      companyName: params.corporateName,
    });
  }
  return null;
}

export async function updateContactMessageStatusAdmin(
  messageId: string,
  status: ContactMessageStatus
): Promise<void> {
  const path = `contactMessages/${messageId}`;
  try {
    await updateDoc(doc(db, 'contactMessages', messageId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveServiceAdmin(
  service: Omit<ServiceItem, 'createdAt' | 'updatedAt'>,
  isNew: boolean
): Promise<void> {
  const serviceId = service.id || `svc_${Date.now()}`;
  const path = `services/${serviceId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'services', serviceId), {
        title: sanitizeText(service.title, 120),
        category: sanitizeText(service.category, 80),
        summary: sanitizeText(service.summary, 400),
        description: sanitizeText(service.description, 3000),
        deliverables: (service.deliverables || []).slice(0, 10),
        imageUrl: sanitizeText(service.imageUrl || '', 500),
        featured: Boolean(service.featured),
        sortOrder: Number(service.sortOrder) || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingSnap = await getDoc(doc(db, 'services', serviceId));
      if (!existingSnap.exists()) {
        await setDoc(doc(db, 'services', serviceId), {
          title: sanitizeText(service.title, 120),
          category: sanitizeText(service.category, 80),
          summary: sanitizeText(service.summary, 400),
          description: sanitizeText(service.description, 3000),
          deliverables: (service.deliverables || []).slice(0, 10),
          imageUrl: sanitizeText(service.imageUrl || '', 500),
          featured: Boolean(service.featured),
          sortOrder: Number(service.sortOrder) || 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(doc(db, 'services', serviceId), {
          title: sanitizeText(service.title, 120),
          category: sanitizeText(service.category, 80),
          summary: sanitizeText(service.summary, 400),
          description: sanitizeText(service.description, 3000),
          deliverables: (service.deliverables || []).slice(0, 10),
          imageUrl: sanitizeText(service.imageUrl || '', 500),
          featured: Boolean(service.featured),
          sortOrder: Number(service.sortOrder) || 1,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteServiceAdmin(serviceId: string): Promise<void> {
  const path = `services/${serviceId}`;
  try {
    await deleteDoc(doc(db, 'services', serviceId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveSiteSettingsAdmin(settings: SiteSettings): Promise<void> {
  const path = 'siteSettings/main';
  try {
    const payload: SiteSettings = {
      companyName: sanitizeText(settings.companyName, 120),
      tagline: sanitizeText(settings.tagline, 200),
      welcomeTitle: sanitizeText(settings.welcomeTitle, 200),
      welcomeSubtitle: sanitizeText(settings.welcomeSubtitle, 600),
      introHeading: sanitizeText(settings.introHeading, 200),
      introBody: sanitizeText(settings.introBody, 2000),
      aboutBackground: sanitizeText(settings.aboutBackground, 3000),
      mission: sanitizeText(settings.mission, 1200),
      vision: sanitizeText(settings.vision, 1200),
      goals: (settings.goals || []).slice(0, 10),
      coreValues: (settings.coreValues || []).slice(0, 10),
      achievements: (settings.achievements || []).slice(0, 10),
      whyChooseUs: (settings.whyChooseUs || []).slice(0, 8),
      teamMembers: (settings.teamMembers || []).slice(0, 12),
      address: sanitizeText(settings.address, 300),
      phonePrimary: sanitizeText(settings.phonePrimary, 40),
      phoneSecondary: sanitizeText(settings.phoneSecondary || '', 40),
      officialEmail: normalizeEmail(settings.officialEmail),
      whatsappNumber: sanitizeText(settings.whatsappNumber || '', 30),
      officeHours: sanitizeText(settings.officeHours || '', 120),
      mapLat: Number(settings.mapLat) || 51.5176,
      mapLng: Number(settings.mapLng) || -0.0815,
      linkedinUrl: sanitizeText(settings.linkedinUrl || '', 250),
      twitterUrl: sanitizeText(settings.twitterUrl || '', 250),
      facebookUrl: sanitizeText(settings.facebookUrl || '', 250),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'siteSettings', 'main'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
