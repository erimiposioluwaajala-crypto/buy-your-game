import React, { useEffect, useState } from 'react';
import { CheckCircle2, Paperclip, Send, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitEnquiry, uploadAttachmentFile } from '../lib/firestoreApi';
import { validateEnquiryInput, type ValidationErrors } from '../utils/validation';
import type { NotificationResult } from '../types/corporate';

const BUDGET_OPTIONS = [
  'Under $50',
  '$50 – $200',
  '$200 – $750',
  '$750+ (Collection / Console Lot)',
  'To Be Confirmed',
];

export function EnquiryPage() {
  const {
    user,
    customerProfile,
    services,
    settings,
    preselectedService,
    setPreselectedService,
    prefillDraft,
    setPrefillDraft,
    clearBasket,
    navigate,
  } = useApp();

  const [fullName, setFullName] = useState(customerProfile?.fullName || '');
  const [companyName, setCompanyName] = useState(customerProfile?.companyName || '');
  const [email, setEmail] = useState(customerProfile?.email || user?.email || '');
  const [phone, setPhone] = useState(customerProfile?.phone || '');
  const [country, setCountry] = useState(customerProfile?.country || '');
  const [subject, setSubject] = useState(prefillDraft?.subject || '');
  const [serviceRequired, setServiceRequired] = useState(
    prefillDraft?.service || preselectedService || services[0]?.title || ''
  );
  const [budget, setBudget] = useState(prefillDraft?.budget || '');
  const [message, setMessage] = useState(prefillDraft?.message || '');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState<{
    referenceNumber: string;
    notification: NotificationResult;
    email: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setServiceRequired(preselectedService);
      setPreselectedService('');
    }
  }, [preselectedService, setPreselectedService]);

  useEffect(() => {
    if (prefillDraft) {
      if (prefillDraft.service) setServiceRequired(prefillDraft.service);
      if (prefillDraft.subject) setSubject(prefillDraft.subject);
      if (prefillDraft.message) setMessage(prefillDraft.message);
      if (prefillDraft.budget) setBudget(prefillDraft.budget);
      setPrefillDraft(null);
    }
  }, [prefillDraft, setPrefillDraft]);

  useEffect(() => {
    if (customerProfile) {
      setFullName((prev) => prev || customerProfile.fullName);
      setCompanyName((prev) => prev || customerProfile.companyName);
      setEmail((prev) => prev || customerProfile.email);
      setPhone((prev) => prev || customerProfile.phone);
      setCountry((prev) => prev || customerProfile.country);
    }
  }, [customerProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validateEnquiryInput({
      fullName,
      companyName,
      email,
      phone,
      country,
      subject,
      serviceRequired,
      budget,
      message,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      let uploadedAttachment: {
        attachmentName: string;
        attachmentUrl: string;
        attachmentSize: number;
      } | null = null;

      if (attachmentFile) {
        uploadedAttachment = await uploadAttachmentFile(attachmentFile);
      }

      const res = await submitEnquiry({
        customerUid: user?.uid || null,
        fullName,
        companyName,
        email,
        phone,
        country,
        subject,
        serviceRequired,
        budget,
        message,
        attachment: uploadedAttachment,
        adminEmail: settings.officialEmail,
        corporateName: settings.companyName,
      });

      clearBasket();
      setSubmittedResult({
        referenceNumber: res.referenceNumber,
        notification: res.notification,
        email: email.trim().toLowerCase(),
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to submit enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedResult) {
    return (
      <div className="bg-slate-50 min-h-screen py-16">
        <div className="max-w-2xl mx-auto px-6">
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Enquiry Submitted Successfully
              </h1>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-1">
              <div className="text-xs font-medium text-slate-500">Enquiry Reference Number</div>
              <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {submittedResult.referenceNumber}
              </div>
              <p className="text-xs text-slate-500 pt-1">
                Saved to {settings.companyName} desk · Store buyers notified
              </p>
            </div>

            <div className="space-y-2 text-sm text-slate-600 leading-relaxed">
              <p>
                {submittedResult.notification.acknowledgementPreview ||
                  `Thank you for contacting ${settings.companyName}. Our specialist buyer or counter team will review your request and follow up at ${submittedResult.email}.`}
              </p>
              <p className="text-xs text-slate-500">
                Notification dispatch status:{' '}
                {submittedResult.notification.customerAcknowledgementSent
                  ? 'Acknowledgement email delivered via SMTP and logged for admin review.'
                  : submittedResult.notification.formspreeDelivered
                    ? 'Delivered to store intake desk and recorded in your Client Portal.'
                    : 'Recorded in store intake desk and Client Portal.'}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('portal')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
              >
                Track in Client Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedResult(null);
                  setSubject('');
                  setMessage('');
                  setAttachmentFile(null);
                }}
                className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Submit Another Enquiry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-16">
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-medium text-blue-700">Buy, Sell &amp; Trade Desk</div>
            <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
              Make a Game Enquiry
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Reserve an in-stock game, ask about rare retro titles, or attach photos/spreadsheets
              of games you want to sell. Every enquiry generates a tracked reference code.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              How Our Counter Processes It
            </h2>
            <ol className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="font-mono font-semibold text-blue-700">01</span>
                <span>Instant reference code generation and stock/trade-in desk assignment.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono font-semibold text-blue-700">02</span>
                <span>Condition check, shipping quote, or cash payout confirmation within 24 hours.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono font-semibold text-blue-700">03</span>
                <span>Track status updates and store replies in your Client Portal.</span>
              </li>
            </ol>
          </div>
        </div>

        <div className="lg:col-span-8">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
          >
            {submitError && (
              <div
                role="alert"
                className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="enq-fullName" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="enq-fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="enq-companyName" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Store / Collector Handle (Optional)
                </label>
                <input
                  id="enq-companyName"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Optional gamer tag or company"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>

              <div>
                <label htmlFor="enq-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Email Address *
                </label>
                <input
                  id="enq-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@player.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="enq-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+44 20 7946 0192"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="enq-country" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Country *
                </label>
                <input
                  id="enq-country"
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="United Kingdom"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.country && <p className="mt-1 text-xs text-red-600">{errors.country}</p>}
              </div>

              <div>
                <label htmlFor="enq-service" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Transaction / Service Required *
                </label>
                <select
                  id="enq-service"
                  required
                  value={serviceRequired}
                  onChange={(e) => setServiceRequired(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {services.map((svc) => (
                    <option key={svc.id} value={svc.title}>
                      {svc.title}
                    </option>
                  ))}
                  <option value="Custom Game Sourcing Request">Custom Game Sourcing Request</option>
                </select>
                {errors.serviceRequired && (
                  <p className="mt-1 text-xs text-red-600">{errors.serviceRequired}</p>
                )}
              </div>

              <div>
                <label htmlFor="enq-subject" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Subject of Enquiry *
                </label>
                <input
                  id="enq-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Reserve PS5 Elden Ring / Trade in 8 Switch games"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject}</p>}
              </div>

              <div>
                <label htmlFor="enq-budget" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Estimated Value / Budget (Optional)
                </label>
                <select
                  id="enq-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  <option value="">Select value range</option>
                  {BUDGET_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                  {budget && !BUDGET_OPTIONS.includes(budget) && (
                    <option value={budget}>{budget}</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="enq-message" className="block text-sm font-medium text-slate-800 mb-1.5">
                Games List, Condition &amp; Message *
              </label>
              <textarea
                id="enq-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="List the game titles, platform (PS5 / Switch / Xbox / Retro), disc/box condition, or whether you prefer cash vs. store credit..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
              {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
            </div>

            <div>
              <label htmlFor="enq-file" className="block text-sm font-medium text-slate-800 mb-1.5">
                Upload Game Photos or Collection List (Optional — JPG, PNG, PDF, CSV up to 5 MB)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label
                  htmlFor="enq-file"
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Paperclip className="w-4 h-4" />
                  <span>Choose File</span>
                </label>
                <input
                  id="enq-file"
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.csv,.png,.jpg,.jpeg,.webp"
                  onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
                  className="sr-only"
                />
                {attachmentFile && (
                  <div className="inline-flex items-center gap-2 text-xs text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg">
                    <span className="truncate max-w-[200px]">{attachmentFile.name}</span>
                    <button
                      type="button"
                      aria-label="Remove selected attachment"
                      onClick={() => setAttachmentFile(null)}
                      className="text-slate-500 hover:text-slate-900"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-600 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
