import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Briefcase,
  CheckCircle2,
  FileDown,
  FileText,
  Globe,
  Inbox,
  LogIn,
  LogOut,
  Mail,
  Plus,
  ShieldAlert,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  deleteServiceAdmin,
  fetchAllCustomersAdmin,
  saveServiceAdmin,
  saveSiteSettingsAdmin,
  subscribeAdminContactMessages,
  subscribeAdminEnquiries,
  subscribeAdminQuotations,
  updateContactMessageStatusAdmin,
  updateEnquiryAdmin,
  updateQuotationAdmin,
} from '../lib/firestoreApi';
import {
  computeBusinessMetrics,
  ENQUIRY_STATUSES,
  QUOTATION_STATUSES,
} from '../utils/validation';
import type {
  ContactMessageRecord,
  CustomerProfile,
  EnquiryRecord,
  EnquiryStatus,
  QuotationRecord,
  QuotationStatus,
  ServiceItem,
  SiteSettings,
} from '../types/corporate';

type AdminSection =
  | 'overview'
  | 'enquiries'
  | 'quotations'
  | 'messages'
  | 'services'
  | 'content'
  | 'customers';

export function AdminPage() {
  const {
    authReady,
    user,
    isAdmin,
    loginWithGoogle,
    logout,
    settings,
    setSettings,
    services,
    setServices,
    reloadPublicContent,
  } = useApp();

  const [section, setSection] = useState<AdminSection>('overview');
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerProfile[]>([]);
  const [statusNotice, setStatusNotice] = useState('');
  const [errorNotice, setErrorNotice] = useState('');

  // Enquiry inspector state
  const [enquiryFilter, setEnquiryFilter] = useState<string>('All');
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [enqStatusDraft, setEnqStatusDraft] = useState<EnquiryStatus>('New');
  const [enqResponseDraft, setEnqResponseDraft] = useState('');
  const [savingEnquiry, setSavingEnquiry] = useState(false);

  // Quotation inspector state
  const [selectedQuote, setSelectedQuote] = useState<QuotationRecord | null>(null);
  const [quoteStatusDraft, setQuoteStatusDraft] = useState<QuotationStatus>('New');
  const [quoteAmountDraft, setQuoteAmountDraft] = useState('');
  const [quoteNotesDraft, setQuoteNotesDraft] = useState('');
  const [savingQuote, setSavingQuote] = useState(false);

  // Service editor state
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isNewService, setIsNewService] = useState(false);
  const [deliverablesText, setDeliverablesText] = useState('');
  const [savingService, setSavingService] = useState(false);

  // Site settings editor state
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(settings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    const unsubEnq = subscribeAdminEnquiries(setEnquiries);
    const unsubQuo = subscribeAdminQuotations(setQuotations);
    const unsubMsg = subscribeAdminContactMessages(setMessages);
    fetchAllCustomersAdmin().then(setCustomers);
    return () => {
      unsubEnq();
      unsubQuo();
      unsubMsg();
    };
  }, [authReady, user, isAdmin]);

  const showNotice = (msg: string) => {
    setErrorNotice('');
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 4000);
  };

  const showError = (err: unknown, fallback: string) => {
    setStatusNotice('');
    setErrorNotice(err instanceof Error ? err.message : fallback);
  };

  if (!authReady) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-6">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-600">
          Verifying administrator session...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-6">
        <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-medium text-blue-700">Restricted Access</div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Administrator Console
            </h1>
            <p className="text-sm text-slate-600">
              Sign in with your authorized administrator Google account to manage customer
              enquiries, quotations, services, and corporate website content.
            </p>
          </div>
          <button
            type="button"
            onClick={loginWithGoogle}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In as Administrator</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="bg-slate-50 min-h-screen py-16 px-6">
        <div className="max-w-lg mx-auto bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <div className="flex items-center gap-2.5 text-amber-700">
            <ShieldAlert className="w-6 h-6" />
            <h1 className="font-display text-xl font-bold text-slate-900">
              Administrator Privileges Required
            </h1>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            You are signed in as <span className="font-medium text-slate-900">{user.email}</span>,
            which does not have administrator access on this platform.
          </p>
          <button
            type="button"
            onClick={logout}
            className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const metrics = computeBusinessMetrics(
    enquiries,
    quotations,
    customers.length,
    services.length
  );

  const filteredEnquiries =
    enquiryFilter === 'All'
      ? enquiries
      : enquiries.filter((item) => item.status === enquiryFilter);

  const handleSelectEnquiry = (item: EnquiryRecord) => {
    setSelectedEnquiry(item);
    setEnqStatusDraft(item.status);
    setEnqResponseDraft(item.adminResponse || '');
  };

  const handleSaveEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEnquiry) return;
    setSavingEnquiry(true);
    try {
      await updateEnquiryAdmin({
        enquiry: selectedEnquiry,
        status: enqStatusDraft,
        adminResponse: enqResponseDraft,
        respondedBy: user.email || 'Administrator',
        adminEmail: settings.officialEmail,
        corporateName: settings.companyName,
      });
      setSelectedEnquiry((prev) =>
        prev ? { ...prev, status: enqStatusDraft, adminResponse: enqResponseDraft } : null
      );
      showNotice(`Updated ${selectedEnquiry.referenceNumber} (${enqStatusDraft}).`);
    } catch (err) {
      showError(err, 'Failed to save enquiry update.');
    } finally {
      setSavingEnquiry(false);
    }
  };

  const handleSelectQuote = (q: QuotationRecord) => {
    setSelectedQuote(q);
    setQuoteStatusDraft(q.status);
    setQuoteAmountDraft(q.quotedAmount || '');
    setQuoteNotesDraft(q.adminNotes || '');
  };

  const handleSaveQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQuote) return;
    setSavingQuote(true);
    try {
      await updateQuotationAdmin({
        quotation: selectedQuote,
        status: quoteStatusDraft,
        quotedAmount: quoteAmountDraft,
        adminNotes: quoteNotesDraft,
        adminEmail: settings.officialEmail,
        corporateName: settings.companyName,
      });
      setSelectedQuote((prev) =>
        prev
          ? {
              ...prev,
              status: quoteStatusDraft,
              quotedAmount: quoteAmountDraft,
              adminNotes: quoteNotesDraft,
            }
          : null
      );
      showNotice(`Updated quotation ${selectedQuote.referenceNumber}.`);
    } catch (err) {
      showError(err, 'Failed to save quotation update.');
    } finally {
      setSavingQuote(false);
    }
  };

  const startNewService = () => {
    setIsNewService(true);
    setEditingService({
      id: `svc_${Date.now()}`,
      title: '',
      category: 'Buy Games',
      summary: '',
      description: '',
      deliverables: [],
      imageUrl: '/src/assets/images/game_buy_sell_trade_1797072436315.jpg',
      featured: true,
      sortOrder: services.length + 1,
    });
    setDeliverablesText('');
  };

  const startEditService = (svc: ServiceItem) => {
    setIsNewService(false);
    setEditingService({ ...svc });
    setDeliverablesText((svc.deliverables || []).join('\n'));
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    setSavingService(true);
    try {
      const deliverables = deliverablesText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 10);
      const updated = { ...editingService, deliverables };
      await saveServiceAdmin(updated, isNewService);
      if (isNewService) {
        setServices((prev) => [...prev, updated]);
      } else {
        setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      }
      setEditingService(null);
      showNotice(`Saved service "${updated.title}".`);
    } catch (err) {
      showError(err, 'Failed to save service.');
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async (svc: ServiceItem) => {
    try {
      await deleteServiceAdmin(svc.id);
      setServices((prev) => prev.filter((s) => s.id !== svc.id));
      showNotice(`Deleted service "${svc.title}".`);
    } catch (err) {
      showError(err, 'Failed to delete service.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSiteSettingsAdmin(settingsDraft);
      setSettings(settingsDraft);
      await reloadPublicContent();
      showNotice('Website content and corporate profile saved.');
    } catch (err) {
      showError(err, 'Failed to publish website content updates.');
    } finally {
      setSavingSettings(false);
    }
  };

  const newEnquiryCount = enquiries.filter((e) => e.status === 'New').length;
  const unreadMessagesCount = messages.filter((m) => m.status === 'Unread').length;

  const sidebarItems: Array<{
    id: AdminSection;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }> = [
    { id: 'overview', label: 'Business Statistics', icon: <BarChart3 className="w-4 h-4" /> },
    {
      id: 'enquiries',
      label: 'Customer Enquiries',
      icon: <Inbox className="w-4 h-4" />,
      count: newEnquiryCount,
    },
    {
      id: 'quotations',
      label: 'Quotation Requests',
      icon: <FileText className="w-4 h-4" />,
      count: metrics.pendingQuotations,
    },
    {
      id: 'messages',
      label: 'Contact Messages',
      icon: <Mail className="w-4 h-4" />,
      count: unreadMessagesCount,
    },
    { id: 'services', label: 'Manage Services', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'content', label: 'Website Content', icon: <Globe className="w-4 h-4" /> },
    { id: 'customers', label: 'Registered Customers', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Top Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-8">
          <div>
            <div className="text-xs text-slate-500">
              Admin Console · {user.email}
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              {settings.companyName} — Operations Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {statusNotice && (
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{statusNotice}</span>
              </div>
            )}
            {errorNotice && (
              <div
                role="alert"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-800 bg-red-50 border border-red-200 px-3 py-1.5 rounded-lg"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{errorNotice}</span>
              </div>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav aria-label="Admin Sections" className="bg-white border border-slate-200 rounded-xl p-2 space-y-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                    section === item.id
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        section === item.id ? 'text-blue-300' : 'text-blue-700 font-semibold'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </aside>

          {/* Main Admin Workspace */}
          <main className="lg:col-span-9 space-y-6">
            {/* OVERVIEW */}
            {section === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs text-slate-500">Total Enquiries</div>
                    <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {metrics.totalEnquiries}
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs text-slate-500">Open Enquiries</div>
                    <div className="font-mono text-2xl font-bold text-amber-700 tabular-nums mt-1">
                      {metrics.openEnquiries}
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs text-slate-500">Response Rate</div>
                    <div className="font-mono text-2xl font-bold text-emerald-700 tabular-nums mt-1">
                      {metrics.responseRate}%
                    </div>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-xl p-5">
                    <div className="text-xs text-slate-500">Quotation Requests</div>
                    <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums mt-1">
                      {metrics.totalQuotations}
                    </div>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display text-base font-bold text-slate-900">
                    Enquiry Pipeline Breakdown
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-2.5 pr-4 font-medium">Status</th>
                          <th className="py-2.5 text-right font-medium">Count</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {ENQUIRY_STATUSES.map((st) => (
                          <tr key={st}>
                            <td className="py-2.5 pr-4 text-slate-800">{st}</td>
                            <td className="py-2.5 text-right font-mono tabular-nums text-slate-900 font-semibold">
                              {metrics.enquiryByStatus[st]}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ENQUIRIES DESK */}
            {section === 'enquiries' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Customer Enquiries ({filteredEnquiries.length})
                    </h2>
                    <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
                      {['All', ...ENQUIRY_STATUSES].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setEnquiryFilter(st)}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                            enquiryFilter === st
                              ? 'bg-white text-slate-900 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredEnquiries.length === 0 ? (
                    <p className="text-sm text-slate-500 py-6 text-center">
                      No enquiries match this status filter.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                          <tr>
                            <th className="py-2.5 pr-4 font-medium">Reference</th>
                            <th className="py-2.5 pr-4 font-medium">Customer</th>
                            <th className="py-2.5 pr-4 font-medium">Service</th>
                            <th className="py-2.5 pr-4 font-medium">Status</th>
                            <th className="py-2.5 text-right font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredEnquiries.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                              <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                                {item.referenceNumber}
                              </td>
                              <td className="py-3 pr-4">
                                <div className="font-medium text-slate-900">{item.fullName}</div>
                                <div className="text-xs text-slate-500">{item.email}</div>
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-700">
                                {item.serviceRequired}
                              </td>
                              <td className="py-3 pr-4 text-xs font-semibold text-blue-700">
                                {item.status}
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleSelectEnquiry(item)}
                                  className="px-3 py-1.5 text-xs font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                                >
                                  Inspect & Respond
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {selectedEnquiry && (
                  <form
                    onSubmit={handleSaveEnquiry}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                      <div>
                        <div className="font-mono text-xs font-semibold text-blue-700">
                          {selectedEnquiry.referenceNumber}
                        </div>
                        <h3 className="font-display text-lg font-bold text-slate-900">
                          {selectedEnquiry.subject}
                        </h3>
                      </div>
                      <div className="text-xs text-slate-500">
                        {selectedEnquiry.fullName} · {selectedEnquiry.phone} ·{' '}
                        {selectedEnquiry.country}
                      </div>
                    </div>

                    <div className="text-sm text-slate-700 space-y-2">
                      {selectedEnquiry.companyName && (
                        <div>
                          <span className="font-medium text-slate-900">Company:</span>{' '}
                          {selectedEnquiry.companyName}
                        </div>
                      )}
                      {selectedEnquiry.budget && (
                        <div>
                          <span className="font-medium text-slate-900">Budget:</span>{' '}
                          {selectedEnquiry.budget}
                        </div>
                      )}
                      <div>
                        <span className="font-medium text-slate-900">Message:</span>
                        <p className="mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
                          {selectedEnquiry.message}
                        </p>
                      </div>
                      {selectedEnquiry.attachmentUrl && (
                        <div className="pt-1">
                          <a
                            href={selectedEnquiry.attachmentUrl}
                            download={selectedEnquiry.attachmentName}
                            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100"
                          >
                            <FileDown className="w-4 h-4" />
                            <span>Download Attachment ({selectedEnquiry.attachmentName})</span>
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                      <div>
                        <label
                          htmlFor="adm-enq-status"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Update Status
                        </label>
                        <select
                          id="adm-enq-status"
                          value={enqStatusDraft}
                          onChange={(e) => setEnqStatusDraft(e.target.value as EnquiryStatus)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          {ENQUIRY_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="adm-enq-response"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Official Administrator Response (visible to customer & emailed if SMTP active)
                      </label>
                      <textarea
                        id="adm-enq-response"
                        rows={4}
                        value={enqResponseDraft}
                        onChange={(e) => setEnqResponseDraft(e.target.value)}
                        placeholder="Write your official response or next-step schedule..."
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedEnquiry(null)}
                        className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        disabled={savingEnquiry}
                        className="px-5 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                      >
                        {savingEnquiry ? 'Saving...' : 'Save Status & Send Response'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* QUOTATIONS */}
            {section === 'quotations' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Quotation Requests ({quotations.length})
                  </h2>
                  {quotations.length === 0 ? (
                    <p className="text-sm text-slate-500 py-6 text-center">
                      No quotation requests submitted yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="border-b border-slate-200 text-xs text-slate-500">
                          <tr>
                            <th className="py-2.5 pr-4 font-medium">Reference</th>
                            <th className="py-2.5 pr-4 font-medium">Customer</th>
                            <th className="py-2.5 pr-4 font-medium">Service & Qty</th>
                            <th className="py-2.5 pr-4 font-medium">Status</th>
                            <th className="py-2.5 text-right font-medium">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {quotations.map((q) => (
                            <tr key={q.id}>
                              <td className="py-3 pr-4 font-mono text-xs font-semibold text-slate-900 tabular-nums">
                                {q.referenceNumber}
                              </td>
                              <td className="py-3 pr-4">
                                <div className="font-medium text-slate-900">{q.customerName}</div>
                                <div className="text-xs text-slate-500">{q.email}</div>
                              </td>
                              <td className="py-3 pr-4 text-xs text-slate-700">
                                <div>{q.serviceRequired}</div>
                                <div className="text-slate-500">
                                  Qty: {q.quantity} · Budget: {q.budget}
                                </div>
                              </td>
                              <td className="py-3 pr-4 text-xs font-semibold text-blue-700">
                                {q.status}
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleSelectQuote(q)}
                                  className="px-3 py-1.5 text-xs font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-100 cursor-pointer"
                                >
                                  Prepare Quote
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {selectedQuote && (
                  <form
                    onSubmit={handleSaveQuote}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <div className="border-b border-slate-200 pb-3">
                      <div className="font-mono text-xs font-semibold text-blue-700">
                        {selectedQuote.referenceNumber}
                      </div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {selectedQuote.serviceRequired} — {selectedQuote.customerName}
                      </h3>
                    </div>
                    <p className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                      {selectedQuote.projectDescription}
                      {selectedQuote.additionalRequirements &&
                        `\n\nAdditional: ${selectedQuote.additionalRequirements}`}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="adm-quo-status"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Quotation Status
                        </label>
                        <select
                          id="adm-quo-status"
                          value={quoteStatusDraft}
                          onChange={(e) => setQuoteStatusDraft(e.target.value as QuotationStatus)}
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
                        >
                          {QUOTATION_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="adm-quo-amount"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Official Quoted Amount
                        </label>
                        <input
                          id="adm-quo-amount"
                          type="text"
                          value={quoteAmountDraft}
                          onChange={(e) => setQuoteAmountDraft(e.target.value)}
                          placeholder="$240 Cash / $288 Store Credit"
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="adm-quo-notes"
                        className="block text-xs font-medium text-slate-700 mb-1"
                      >
                        Commercial Proposal Notes
                      </label>
                      <textarea
                        id="adm-quo-notes"
                        rows={3}
                        value={quoteNotesDraft}
                        onChange={(e) => setQuoteNotesDraft(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedQuote(null)}
                        className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="submit"
                        disabled={savingQuote}
                        className="px-5 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                      >
                        {savingQuote ? 'Saving...' : 'Save Quotation'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* CONTACT MESSAGES */}
            {section === 'messages' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Contact Form Messages ({messages.length})
                </h2>
                {messages.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    No direct contact messages yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className="border border-slate-200 rounded-lg p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-slate-900">{msg.subject}</div>
                            <div className="text-xs text-slate-500">
                              {msg.fullName} · {msg.email} {msg.phone ? `· ${msg.phone}` : ''}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-blue-700">
                              {msg.status}
                            </span>
                            {msg.status !== 'Replied' && (
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await updateContactMessageStatusAdmin(msg.id, 'Replied');
                                    showNotice('Contact message marked as replied.');
                                  } catch (err) {
                                    showError(err, 'Failed to update contact message status.');
                                  }
                                }}
                                className="px-3 py-1 text-xs font-medium text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                              >
                                Mark Replied
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-sm text-slate-700">{msg.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* MANAGE SERVICES */}
            {section === 'services' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Services Catalog ({services.length})
                    </h2>
                    <button
                      type="button"
                      onClick={startNewService}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Service</span>
                    </button>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {services.map((svc) => (
                      <div
                        key={svc.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="text-xs text-blue-700 font-medium">{svc.category}</div>
                          <div className="font-semibold text-slate-900">{svc.title}</div>
                          <p className="text-xs text-slate-600 max-w-xl">{svc.summary}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditService(svc)}
                            className="px-3 py-1.5 text-xs font-medium text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${svc.title}`}
                            onClick={() => handleDeleteService(svc)}
                            className="p-1.5 text-red-700 border border-red-200 rounded-lg hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {editingService && (
                  <form
                    onSubmit={handleSaveService}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {isNewService ? 'Add New Service' : `Edit: ${editingService.title}`}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Service Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingService.title}
                          onChange={(e) =>
                            setEditingService({ ...editingService, title: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Category *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingService.category}
                          onChange={(e) =>
                            setEditingService({ ...editingService, category: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Image Path / URL
                        </label>
                        <input
                          type="text"
                          value={editingService.imageUrl}
                          onChange={(e) =>
                            setEditingService({ ...editingService, imageUrl: e.target.value })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Display Order
                        </label>
                        <input
                          type="number"
                          value={editingService.sortOrder}
                          onChange={(e) =>
                            setEditingService({
                              ...editingService,
                              sortOrder: Number(e.target.value) || 1,
                            })
                          }
                          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Short Summary *
                      </label>
                      <input
                        type="text"
                        required
                        value={editingService.summary}
                        onChange={(e) =>
                          setEditingService({ ...editingService, summary: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Full Description *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={editingService.description}
                        onChange={(e) =>
                          setEditingService({ ...editingService, description: e.target.value })
                        }
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Deliverables (one per line)
                      </label>
                      <textarea
                        rows={3}
                        value={deliverablesText}
                        onChange={(e) => setDeliverablesText(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setEditingService(null)}
                        className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingService}
                        className="px-5 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                      >
                        {savingService ? 'Saving...' : 'Save Service'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* WEBSITE CONTENT */}
            {section === 'content' && (
              <form
                onSubmit={handleSaveSettings}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
              >
                <div className="border-b border-slate-200 pb-4">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Manage Website Content & Company Profile
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    All edits save directly to Firestore and update the live corporate website.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.companyName}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, companyName: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.tagline}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Homepage Welcome Title
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.welcomeTitle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, welcomeTitle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Homepage Welcome Subtitle
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={settingsDraft.welcomeSubtitle}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, welcomeSubtitle: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Company Introduction Body
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={settingsDraft.introBody}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, introBody: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      About Us Background
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={settingsDraft.aboutBackground}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, aboutBackground: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Mission Statement
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={settingsDraft.mission}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, mission: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Vision Statement
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={settingsDraft.vision}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, vision: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Office Address
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.address}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, address: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Official Email
                    </label>
                    <input
                      type="email"
                      required
                      value={settingsDraft.officialEmail}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, officialEmail: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Primary Phone
                    </label>
                    <input
                      type="text"
                      required
                      value={settingsDraft.phonePrimary}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, phonePrimary: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Office Hours
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.officeHours}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, officeHours: e.target.value })
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                  >
                    {savingSettings ? 'Publishing Updates...' : 'Save Website Content'}
                  </button>
                </div>
              </form>
            )}

            {/* REGISTERED CUSTOMERS */}
            {section === 'customers' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Registered Customers ({customers.length})
                </h2>
                {customers.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    No customer accounts registered yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-2.5 pr-4 font-medium">Full Name</th>
                          <th className="py-2.5 pr-4 font-medium">Email</th>
                          <th className="py-2.5 pr-4 font-medium">Company</th>
                          <th className="py-2.5 font-medium">Country</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {customers.map((c) => (
                          <tr key={c.uid}>
                            <td className="py-3 pr-4 font-medium text-slate-900">{c.fullName}</td>
                            <td className="py-3 pr-4 text-slate-600">{c.email}</td>
                            <td className="py-3 pr-4 text-slate-600">{c.companyName || '—'}</td>
                            <td className="py-3 text-slate-600">{c.country || '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
