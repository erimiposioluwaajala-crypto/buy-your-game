export type PageRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'enquiry'
  | 'quote'
  | 'portal'
  | 'contact'
  | 'admin';

export type EnquiryStatus =
  | 'New'
  | 'Under Review'
  | 'In Progress'
  | 'Responded'
  | 'Completed'
  | 'Rejected';

export type QuotationStatus =
  | 'New'
  | 'Under Review'
  | 'Quoted'
  | 'Approved'
  | 'Declined';

export type ContactMessageStatus = 'Unread' | 'Read' | 'Replied';

export interface CoreValueItem {
  title: string;
  description: string;
}

export interface AchievementItem {
  year: string;
  metric: string;
  title: string;
  description: string;
}

export interface DifferentiatorItem {
  title: string;
  description: string;
  metric: string;
}

export interface TeamMember {
  name: string;
  role: string;
  division: string;
  bio: string;
}

export interface SiteSettings {
  companyName: string;
  tagline: string;
  welcomeTitle: string;
  welcomeSubtitle: string;
  introHeading: string;
  introBody: string;
  aboutBackground: string;
  mission: string;
  vision: string;
  goals: string[];
  coreValues: CoreValueItem[];
  achievements: AchievementItem[];
  whyChooseUs: DifferentiatorItem[];
  teamMembers: TeamMember[];
  address: string;
  phonePrimary: string;
  phoneSecondary: string;
  officialEmail: string;
  whatsappNumber: string;
  officeHours: string;
  mapLat: number;
  mapLng: number;
  linkedinUrl: string;
  twitterUrl: string;
  facebookUrl: string;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  description: string;
  deliverables: string[];
  imageUrl: string;
  featured: boolean;
  sortOrder: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type GamePlatform =
  | 'PS5'
  | 'Nintendo Switch'
  | 'Xbox Series X'
  | 'Retro & Classics'
  | 'Consoles';

export type GameCondition = 'Brand New Sealed' | 'Mint Pre-Owned' | 'Tested Complete';

export interface GameListing {
  id: string;
  sku: string;
  title: string;
  platform: GamePlatform;
  genre: string;
  condition: GameCondition;
  buyPrice: number;
  sellCashOffer: number;
  sellCreditOffer: number;
  stockCount: number;
  imageUrl: string;
}

export interface BasketItem {
  game: GameListing;
  mode: 'buy' | 'sell';
  quantity: number;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  role: string;
  organization: string;
  quote: string;
  outcomeMetric: string;
  createdAt?: unknown;
}

export interface CustomerProfile {
  uid: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  country: string;
  role: 'customer' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EnquiryRecord {
  id: string;
  referenceNumber: string;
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
  attachmentName: string;
  attachmentUrl: string;
  attachmentSize: number;
  status: EnquiryStatus;
  adminResponse: string;
  respondedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface QuotationRecord {
  id: string;
  referenceNumber: string;
  customerUid: string | null;
  customerName: string;
  email: string;
  phone: string;
  serviceRequired: string;
  quantity: string;
  budget: string;
  projectDescription: string;
  additionalRequirements: string;
  status: QuotationStatus;
  quotedAmount: string;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessageRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface NotificationResult {
  ok: boolean;
  deliveryMode: 'smtp' | 'formspree' | 'in-app-recorded';
  customerAcknowledgementSent: boolean;
  adminNotified: boolean;
  formspreeDelivered?: boolean;
  acknowledgementPreview: string;
}
