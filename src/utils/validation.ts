import type {
  BasketItem,
  EnquiryStatus,
  GameListing,
  QuotationStatus,
} from '../types/corporate';

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ENQUIRY_REF_REGEX = /^ENQ-[0-9]{4}-[A-Z0-9]{6}$/;
export const QUOTATION_REF_REGEX = /^QUO-[0-9]{4}-[A-Z0-9]{6}$/;
export const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

export const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Under Review',
  'In Progress',
  'Responded',
  'Completed',
  'Rejected',
];

export const QUOTATION_STATUSES: QuotationStatus[] = [
  'New',
  'Under Review',
  'Quoted',
  'Approved',
  'Declined',
];

export const FIELD_LIMITS = {
  fullName: { min: 2, max: 120 },
  companyName: { max: 150 },
  email: { min: 5, max: 150 },
  phone: { min: 5, max: 40 },
  country: { min: 2, max: 80 },
  subject: { min: 3, max: 200 },
  serviceRequired: { min: 2, max: 120 },
  budget: { max: 80 },
  message: { min: 10, max: 4000 },
  quantity: { min: 1, max: 80 },
  projectDescription: { min: 10, max: 4000 },
  additionalRequirements: { max: 2000 },
  contactSubject: { min: 2, max: 200 },
  contactMessage: { min: 5, max: 3000 },
  attachmentMaxBytes: 5 * 1024 * 1024,
} as const;

export function generateReferenceNumber(prefix: 'ENQ' | 'QUO', year = new Date().getFullYear()): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `${prefix}-${year}-${suffix}`;
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return (
    trimmed.length >= FIELD_LIMITS.email.min &&
    trimmed.length <= FIELD_LIMITS.email.max &&
    EMAIL_REGEX.test(trimmed)
  );
}

export interface EnquiryInput {
  fullName: string;
  companyName?: string;
  email: string;
  phone: string;
  country: string;
  subject: string;
  serviceRequired: string;
  budget?: string;
  message: string;
}

export interface ValidationErrors {
  [field: string]: string;
}

export function validateEnquiryInput(input: EnquiryInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const fullName = input.fullName.trim();
  const companyName = (input.companyName || '').trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const country = input.country.trim();
  const subject = input.subject.trim();
  const serviceRequired = input.serviceRequired.trim();
  const budget = (input.budget || '').trim();
  const message = input.message.trim();

  if (fullName.length < FIELD_LIMITS.fullName.min || fullName.length > FIELD_LIMITS.fullName.max) {
    errors.fullName = `Full name must be between ${FIELD_LIMITS.fullName.min} and ${FIELD_LIMITS.fullName.max} characters.`;
  }
  if (companyName.length > FIELD_LIMITS.companyName.max) {
    errors.companyName = `Company or handle cannot exceed ${FIELD_LIMITS.companyName.max} characters.`;
  }
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone.length < FIELD_LIMITS.phone.min || phone.length > FIELD_LIMITS.phone.max) {
    errors.phone = `Phone number must be between ${FIELD_LIMITS.phone.min} and ${FIELD_LIMITS.phone.max} characters.`;
  }
  if (country.length < FIELD_LIMITS.country.min || country.length > FIELD_LIMITS.country.max) {
    errors.country = 'Please specify your country or region.';
  }
  if (subject.length < FIELD_LIMITS.subject.min || subject.length > FIELD_LIMITS.subject.max) {
    errors.subject = `Subject must be between ${FIELD_LIMITS.subject.min} and ${FIELD_LIMITS.subject.max} characters.`;
  }
  if (serviceRequired.length < FIELD_LIMITS.serviceRequired.min) {
    errors.serviceRequired = 'Please select the service or transaction type.';
  }
  if (budget.length > FIELD_LIMITS.budget.max) {
    errors.budget = `Budget cannot exceed ${FIELD_LIMITS.budget.max} characters.`;
  }
  if (message.length < FIELD_LIMITS.message.min || message.length > FIELD_LIMITS.message.max) {
    errors.message = `Message must be between ${FIELD_LIMITS.message.min} and ${FIELD_LIMITS.message.max} characters.`;
  }

  return errors;
}

export interface QuotationInput {
  customerName: string;
  email: string;
  phone: string;
  serviceRequired: string;
  quantity: string;
  budget: string;
  projectDescription: string;
  additionalRequirements?: string;
}

export function validateQuotationInput(input: QuotationInput): ValidationErrors {
  const errors: ValidationErrors = {};
  const customerName = input.customerName.trim();
  const email = input.email.trim();
  const phone = input.phone.trim();
  const serviceRequired = input.serviceRequired.trim();
  const quantity = input.quantity.trim();
  const budget = input.budget.trim();
  const projectDescription = input.projectDescription.trim();
  const additionalRequirements = (input.additionalRequirements || '').trim();

  if (customerName.length < FIELD_LIMITS.fullName.min || customerName.length > FIELD_LIMITS.fullName.max) {
    errors.customerName = 'Customer name must be at least 2 characters.';
  }
  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone.length < FIELD_LIMITS.phone.min || phone.length > FIELD_LIMITS.phone.max) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (serviceRequired.length < FIELD_LIMITS.serviceRequired.min) {
    errors.serviceRequired = 'Please select a product or service.';
  }
  if (quantity.length < FIELD_LIMITS.quantity.min || quantity.length > FIELD_LIMITS.quantity.max) {
    errors.quantity = 'Please specify quantity of games or consoles.';
  }
  if (budget.length < 1 || budget.length > FIELD_LIMITS.budget.max) {
    errors.budget = 'Please specify an estimated price or payout range.';
  }
  if (
    projectDescription.length < FIELD_LIMITS.projectDescription.min ||
    projectDescription.length > FIELD_LIMITS.projectDescription.max
  ) {
    errors.projectDescription = 'Description must be at least 10 characters.';
  }
  if (additionalRequirements.length > FIELD_LIMITS.additionalRequirements.max) {
    errors.additionalRequirements = 'Additional requirements exceed maximum length.';
  }

  return errors;
}

export interface ContactInput {
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

export function validateContactInput(input: ContactInput): ValidationErrors {
  const errors: ValidationErrors = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (input.subject.trim().length < FIELD_LIMITS.contactSubject.min) {
    errors.subject = 'Please enter a subject.';
  }
  if (input.message.trim().length < FIELD_LIMITS.contactMessage.min) {
    errors.message = 'Please enter a message of at least 5 characters.';
  }
  return errors;
}

export function computeBusinessMetrics(
  enquiries: Array<{ status: EnquiryStatus }>,
  quotations: Array<{ status: QuotationStatus }>,
  customersCount: number,
  servicesCount: number
) {
  const enquiryByStatus: Record<EnquiryStatus, number> = {
    New: 0,
    'Under Review': 0,
    'In Progress': 0,
    Responded: 0,
    Completed: 0,
    Rejected: 0,
  };
  for (const item of enquiries) {
    if (item.status in enquiryByStatus) {
      enquiryByStatus[item.status] += 1;
    }
  }

  const resolvedCount = enquiryByStatus.Responded + enquiryByStatus.Completed;
  const responseRate = enquiries.length > 0 ? Math.round((resolvedCount / enquiries.length) * 100) : 0;

  return {
    totalEnquiries: enquiries.length,
    openEnquiries: enquiryByStatus.New + enquiryByStatus['Under Review'] + enquiryByStatus['In Progress'],
    completedEnquiries: enquiryByStatus.Completed,
    responseRate,
    enquiryByStatus,
    totalQuotations: quotations.length,
    pendingQuotations: quotations.filter((q) => q.status === 'New' || q.status === 'Under Review').length,
    customersCount,
    servicesCount,
  };
}

export function filterGameCatalog(
  games: GameListing[],
  options: { platform?: string; search?: string }
): GameListing[] {
  const platform = options.platform || 'All';
  const q = (options.search || '').trim().toLowerCase();

  return games.filter((g) => {
    const matchesPlatform = platform === 'All' || g.platform === platform;
    if (!matchesPlatform) return false;
    if (!q) return true;
    return (
      g.title.toLowerCase().includes(q) ||
      g.platform.toLowerCase().includes(q) ||
      g.genre.toLowerCase().includes(q) ||
      g.sku.toLowerCase().includes(q)
    );
  });
}

export function calculateBasketSummary(items: BasketItem[]) {
  let buyCount = 0;
  let buyTotal = 0;
  let sellCount = 0;
  let sellCashTotal = 0;
  let sellCreditTotal = 0;

  for (const item of items) {
    const qty = Math.max(0, Math.floor(item.quantity));
    if (item.mode === 'buy') {
      buyCount += qty;
      buyTotal += item.game.buyPrice * qty;
    } else {
      sellCount += qty;
      sellCashTotal += item.game.sellCashOffer * qty;
      sellCreditTotal += item.game.sellCreditOffer * qty;
    }
  }

  return {
    buyCount,
    buyTotal: Number(buyTotal.toFixed(2)),
    sellCount,
    sellCashTotal: Number(sellCashTotal.toFixed(2)),
    sellCreditTotal: Number(sellCreditTotal.toFixed(2)),
    totalItems: buyCount + sellCount,
    netCashBalance: Number((buyTotal - sellCashTotal).toFixed(2)),
  };
}

export function formatBasketSummaryText(items: BasketItem[]): string {
  if (items.length === 0) return '';
  const summary = calculateBasketSummary(items);
  const lines = items.map((item) => {
    const unitPrice =
      item.mode === 'buy'
        ? `$${item.game.buyPrice.toFixed(2)} buy`
        : `$${item.game.sellCashOffer.toFixed(2)} cash / $${item.game.sellCreditOffer.toFixed(2)} credit`;
    return `- [${item.mode === 'buy' ? 'BUY' : 'SELL/TRADE-IN'}] ${item.quantity}x ${item.game.title} (${item.game.platform}, ${item.game.condition}, SKU ${item.game.sku}) @ ${unitPrice}`;
  });
  if (summary.buyCount > 0) {
    lines.push(`Buy Order Subtotal (${summary.buyCount} items): $${summary.buyTotal.toFixed(2)}`);
  }
  if (summary.sellCount > 0) {
    lines.push(
      `Trade-In Payout (${summary.sellCount} items): $${summary.sellCashTotal.toFixed(2)} Cash or $${summary.sellCreditTotal.toFixed(2)} Store Credit`
    );
  }
  return lines.join('\n');
}
