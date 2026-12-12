import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CompanyLogo } from './CompanyLogo';
import type { PageRoute } from '../types/corporate';

const NAV_LINKS: Array<{ label: string; route: PageRoute }> = [
  { label: 'About', route: 'about' },
  { label: 'Buy & Sell', route: 'services' },
  { label: 'Enquiry', route: 'enquiry' },
  { label: 'Sell Quote', route: 'quote' },
  { label: 'Contact', route: 'contact' },
];

export function Navbar() {
  const { route, navigate, settings, isAdmin } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (target: PageRoute) => {
    setMobileOpen(false);
    navigate(target);
  };

  const actionLabel = isAdmin ? 'Admin Console' : 'Client Portal';
  const actionRoute: PageRoute = isAdmin ? 'admin' : 'portal';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark + Emblem */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-700 transition-colors"
        >
          <CompanyLogo variant="dark" />
          <span>{settings.companyName}</span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_LINKS.map((item) => {
            const active = route === item.route;
            return (
              <a
                key={item.route}
                href={`/${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.route);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-slate-900 border-blue-700 font-semibold'
                    : 'border-transparent hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action button + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(actionRoute)}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {actionLabel}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-6 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              route === 'home' ? 'bg-slate-100 text-slate-900 font-semibold' : 'text-slate-700'
            }`}
          >
            Home
          </button>
          {NAV_LINKS.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                route === item.route
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-700'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => handleNav('portal')}
              className="w-full px-4 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg text-center"
            >
              Client Portal
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="w-full px-4 py-2.5 text-sm font-medium text-slate-900 border border-slate-300 rounded-lg text-center"
              >
                Admin Console
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
