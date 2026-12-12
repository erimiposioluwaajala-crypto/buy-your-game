import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitQuotation } from '../lib/firestoreApi';
import { validateQuotationInput, type ValidationErrors } from '../utils/validation';
import type { NotificationResult } from '../types/corporate';

const QUOTE_BUDGETS = [
  'Under $100',
  '$100 – $350',
  '$350 – $1,000',
  '$1,000+ (Bulk Lot / Console Collection)',
];

export function QuotationPage() {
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

  const [customerName, setCustomerName] = useState(customerProfile?.fullName || '');
  const [email, setEmail] = useState(customerProfile?.email || user?.email || '');
  const [phone, setPhone] = useState(customerProfile?.phone || '');
  const [serviceRequired, setServiceRequired] = useState(
    prefillDraft?.service || preselectedService || services[1]?.title || services[0]?.title || ''
  );
  const [quantity, setQuantity] = useState(prefillDraft?.quantity || '');
  const [budget, setBudget] = useState(prefillDraft?.budget || QUOTE_BUDGETS[0]);
  const [projectDescription, setProjectDescription] = useState(prefillDraft?.message || '');
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedQuote, setSubmittedQuote] = useState<{
    referenceNumber: string;
    notification: NotificationResult;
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
      if (prefillDraft.quantity) setQuantity(prefillDraft.quantity);
      if (prefillDraft.budget) setBudget(prefillDraft.budget);
      if (prefillDraft.message) setProjectDescription(prefillDraft.message);
      setPrefillDraft(null);
    }
  }, [prefillDraft, setPrefillDraft]);

  useEffect(() => {
    if (customerProfile) {
      setCustomerName((prev) => prev || customerProfile.fullName);
      setEmail((prev) => prev || customerProfile.email);
      setPhone((prev) => prev || customerProfile.phone);
    }
  }, [customerProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    const validationErrors = validateQuotationInput({
      customerName,
      email,
      phone,
      serviceRequired,
      quantity,
      budget,
      projectDescription,
      additionalRequirements,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const res = await submitQuotation({
        customerUid: user?.uid || null,
        customerName,
        email,
        phone,
        serviceRequired,
        quantity,
        budget,
        projectDescription,
        additionalRequirements,
        adminEmail: settings.officialEmail,
        corporateName: settings.companyName,
      });

      clearBasket();
      setSubmittedQuote({
        referenceNumber: res.referenceNumber,
        notification: res.notification,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to submit quotation request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedQuote) {
    return (
      <div className="bg-slate-50 min-h-screen py-16">
        <div className="max-w-2xl mx-auto px-6">
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-6">
            <div className="flex items-center gap-3 text-emerald-700">
              <CheckCircle2 className="w-7 h-7 shrink-0" />
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Quotation Request Logged
              </h1>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-1">
              <div className="text-xs font-medium text-slate-500">Quotation Reference</div>
              <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                {submittedQuote.referenceNumber}
              </div>
              <p className="text-xs text-slate-500 pt-1">
                Valuation buyer notified · Status: New
              </p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {submittedQuote.notification.acknowledgementPreview ||
                'Your game trade-in or bundle details have been saved. Our buyers will prepare an itemised cash and store-credit offer and publish it in your Client Portal.'}
            </p>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('portal')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
              >
                View Quotations in Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  setSubmittedQuote(null);
                  setQuantity('');
                  setProjectDescription('');
                  setAdditionalRequirements('');
                }}
                className="px-5 py-2.5 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Submit Another Request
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
            <div className="text-xs font-medium text-blue-700">Trade-In &amp; Bulk Quotes</div>
            <h1 className="font-display text-3xl font-bold text-slate-900 tracking-tight">
              Request a Sell or Bundle Quote
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Tell us which games, consoles, or collector lots you want to sell—or request pricing on
              a custom console + game bundle from {settings.companyName}.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 text-xs text-slate-600 leading-relaxed">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Valuation Guarantee
            </h2>
            <p>Every trade-in quote gives you both a Cash Payout figure and a +20% Store Credit figure.</p>
            <p>Once approved by our buyer, your official quote appears inside your Client Portal.</p>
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
                <label htmlFor="quo-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Customer Name *
                </label>
                <input
                  id="quo-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Marcus Vance"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs text-red-600">{errors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="quo-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Email *
                </label>
                <input
                  id="quo-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="marcus@collector.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="quo-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Phone Number *
                </label>
                <input
                  id="quo-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+44 20 7946 0400"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="quo-service" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Product or Service Required *
                </label>
                <select
                  id="quo-service"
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
                  <option value="Custom Console & Game Bundle">Custom Console &amp; Game Bundle</option>
                </select>
                {errors.serviceRequired && (
                  <p className="mt-1 text-xs text-red-600">{errors.serviceRequired}</p>
                )}
              </div>

              <div>
                <label htmlFor="quo-quantity" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Quantity (Games / Consoles) *
                </label>
                <input
                  id="quo-quantity"
                  type="text"
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 18 Switch games + 1 OLED console"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
                {errors.quantity && (
                  <p className="mt-1 text-xs text-red-600">{errors.quantity}</p>
                )}
              </div>

              <div>
                <label htmlFor="quo-budget" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Expected Payout or Budget *
                </label>
                <select
                  id="quo-budget"
                  required
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                >
                  {QUOTE_BUDGETS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                  {budget && !QUOTE_BUDGETS.includes(budget) && (
                    <option value={budget}>{budget}</option>
                  )}
                </select>
                {errors.budget && <p className="mt-1 text-xs text-red-600">{errors.budget}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="quo-description" className="block text-sm font-medium text-slate-800 mb-1.5">
                Games &amp; Hardware Description *
              </label>
              <textarea
                id="quo-description"
                rows={4}
                required
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="List the exact titles, platform, completeness (boxed/disc only/sealed), and console storage capacity..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
              {errors.projectDescription && (
                <p className="mt-1 text-xs text-red-600">{errors.projectDescription}</p>
              )}
            </div>

            <div>
              <label htmlFor="quo-additional" className="block text-sm font-medium text-slate-800 mb-1.5">
                Payout Preference &amp; Notes (Optional)
              </label>
              <textarea
                id="quo-additional"
                rows={3}
                value={additionalRequirements}
                onChange={(e) => setAdditionalRequirements(e.target.value)}
                placeholder="Bank transfer cash payout vs. +20% store credit, mail-in shipping label request, or in-store drop-off date..."
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>

            <div className="pt-2 flex items-center justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                <span>{submitting ? 'Submitting Request...' : 'Request Quotation'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
