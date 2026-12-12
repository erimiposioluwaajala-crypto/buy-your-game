import React, { useEffect, useState } from 'react';
import { CheckCircle2, FileDown, LogIn, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { fetchCustomerSubmissions, updateCustomerProfile } from '../lib/firestoreApi';
import type { EnquiryRecord, QuotationRecord } from '../types/corporate';

type PortalTab = 'enquiries' | 'quotations' | 'profile';

export function PortalPage() {
  const {
    authReady,
    user,
    isAdmin,
    customerProfile,
    setCustomerProfile,
    loginWithGoogle,
    logout,
    navigate,
    settings,
  } = useApp();

  const [tab, setTab] = useState<PortalTab>('enquiries');
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [quotations, setQuotations] = useState<QuotationRecord[]>([]);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [submissionsError, setSubmissionsError] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (customerProfile) {
      setFullName(customerProfile.fullName || '');
      setPhone(customerProfile.phone || '');
      setCompanyName(customerProfile.companyName || '');
      setCountry(customerProfile.country || '');
    }
  }, [customerProfile]);

  useEffect(() => {
    if (!authReady || !user) {
      setEnquiries([]);
      setQuotations([]);
      return;
    }
    let active = true;
    setLoadingSubmissions(true);
    setSubmissionsError('');
    fetchCustomerSubmissions(user.uid, user.email || '')
      .then((res) => {
        if (!active) return;
        setEnquiries(res.enquiries);
        setQuotations(res.quotations);
      })
      .catch((err) => {
        if (!active) return;
        setSubmissionsError(
          err instanceof Error ? err.message : 'Unable to load your submitted records.'
        );
      })
      .finally(() => {
        if (active) setLoadingSubmissions(false);
      });
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const handleLogin = async () => {
    setAuthError('');
    try {
      await loginWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Sign in failed. Please allow popups and try again.'
      );
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || fullName.trim().length < 2) return;
    setSavingProfile(true);
    setProfileSaved(false);
    setProfileError('');
    try {
      await updateCustomerProfile(user.uid, {
        fullName,
        phone,
        companyName,
        country,
      });
      setCustomerProfile((prev) =>
        prev
          ? {
              ...prev,
              fullName: fullName.trim(),
              phone: phone.trim(),
              companyName: companyName.trim(),
              country: country.trim(),
            }
          : prev
      );
      setProfileSaved(true);
    } catch (err) {
      setProfileError(
        err instanceof Error ? err.message : 'Unable to save profile changes. Please try again.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  if (!authReady) {
    return (
      <div className="bg-slate-50 min-h-screen py-16">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-600">
            Loading Client Portal...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="bg-slate-50 min-h-screen py-16">
        <div className="max-w-xl mx-auto px-6">
          <div className="bg-white border border-slate-200 rounded-xl p-8 sm:p-10 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-medium text-blue-700">Customer Portal</div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Sign In or Register Account
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Access your {settings.companyName} customer account to track game orders, monitor
                trade-in cash or credit quotes, and manage your delivery profile.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
              >
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={handleLogin}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Continue with Google Account</span>
            </button>

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <span>Need to submit a new request first?</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('enquiry')}
                  className="font-semibold text-blue-700 hover:underline cursor-pointer"
                >
                  Make an Enquiry
                </button>
                <button
                  type="button"
                  onClick={() => navigate('quote')}
                  className="font-semibold text-slate-800 hover:underline cursor-pointer"
                >
                  Request a Quote
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-screen py-12">
      <div className="max-w-6xl mx-auto px-6 space-y-8">
        {/* Account Header */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <UserCheck className="w-4 h-4 text-blue-700" />
              <span>Customer Account</span>
              <span aria-hidden="true">·</span>
              <span>{user.email}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Welcome, {customerProfile?.fullName || user.displayName || 'Client'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Open Admin Dashboard</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('enquiry')}
              className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              New Enquiry
            </button>
            <button
              type="button"
              onClick={() => navigate('contact')}
              className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Contact Desk
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Customer Portal Sections"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'enquiries'}
            onClick={() => setTab('enquiries')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === 'enquiries' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            My Enquiries ({enquiries.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'quotations'}
            onClick={() => setTab('quotations')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === 'quotations' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            My Quotations ({quotations.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'profile'}
            onClick={() => setTab('profile')}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors cursor-pointer ${
              tab === 'profile' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
            }`}
          >
            Profile Settings
          </button>
        </div>

        {submissionsError && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
          >
            {submissionsError}
          </div>
        )}

        {/* Enquiries Tab */}
        {tab === 'enquiries' && (
          <div className="space-y-4">
            {loadingSubmissions ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
                Loading your enquiries...
              </div>
            ) : enquiries.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
                <p className="text-sm text-slate-600">
                  No enquiries found for your account ({user.email}).
                </p>
                <button
                  type="button"
                  onClick={() => navigate('enquiry')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
                >
                  Submit Your First Enquiry
                </button>
              </div>
            ) : (
              enquiries.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {item.referenceNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.serviceRequired}</span>
                      </div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {item.subject}
                      </h2>
                    </div>
                    <div className="text-sm font-semibold text-blue-700">
                      Status: {item.status}
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{item.message}</p>

                  {item.attachmentUrl && (
                    <a
                      href={item.attachmentUrl}
                      download
                      className="inline-flex items-center gap-2 text-xs font-medium text-blue-700 hover:underline"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>Download Attachment ({item.attachmentName})</span>
                    </a>
                  )}

                  {item.adminResponse && (
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1">
                      <div className="text-xs font-semibold text-slate-900">
                        Administrator Response
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {item.adminResponse}
                      </p>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Quotations Tab */}
        {tab === 'quotations' && (
          <div className="space-y-4">
            {loadingSubmissions ? (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-sm text-slate-500">
                Loading your quotations...
              </div>
            ) : quotations.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
                <p className="text-sm text-slate-600">
                  No quotation requests found for your account ({user.email}).
                </p>
                <button
                  type="button"
                  onClick={() => navigate('quote')}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Request a Quotation
                </button>
              </div>
            ) : (
              quotations.map((q) => (
                <div
                  key={q.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {q.referenceNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Quantity: {q.quantity}</span>
                        <span aria-hidden="true">·</span>
                        <span>Budget: {q.budget}</span>
                      </div>
                      <h2 className="font-display text-lg font-bold text-slate-900">
                        {q.serviceRequired}
                      </h2>
                    </div>
                    <div className="text-sm font-semibold text-blue-700">
                      Status: {q.status}
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed">{q.projectDescription}</p>

                  {(q.quotedAmount || q.adminNotes) && (
                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1">
                      {q.quotedAmount && (
                        <div className="font-mono text-base font-bold text-slate-900 tabular-nums">
                          Official Quote: {q.quotedAmount}
                        </div>
                      )}
                      {q.adminNotes && (
                        <p className="text-sm text-slate-700 leading-relaxed">{q.adminNotes}</p>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Profile Tab */}
        {tab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-2xl space-y-5"
          >
            <h2 className="font-display text-xl font-bold text-slate-900">
              Update Customer Profile
            </h2>

            {profileSaved && (
              <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-sm text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Profile updated successfully.</span>
              </div>
            )}

            {profileError && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
              >
                {profileError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label htmlFor="prof-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Registered Email
                </label>
                <input
                  id="prof-email"
                  type="email"
                  disabled
                  value={user.email || ''}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-100 text-slate-500"
                />
              </div>
              <div>
                <label htmlFor="prof-company" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Company Name
                </label>
                <input
                  id="prof-company"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label htmlFor="prof-country" className="block text-sm font-medium text-slate-800 mb-1.5">
                  Country
                </label>
                <input
                  id="prof-country"
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                {savingProfile ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
