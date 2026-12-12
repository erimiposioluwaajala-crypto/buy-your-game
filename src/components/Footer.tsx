import { useApp } from '../context/AppContext';
import { CompanyLogo } from './CompanyLogo';

export function Footer() {
  const { settings, navigate } = useApp();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2.5 font-display text-lg font-bold text-white tracking-tight">
            <CompanyLogo variant="light" />
            <span>{settings.companyName}</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed max-w-xs">
            {settings.tagline}
          </p>
          <p className="text-xs text-slate-500">{settings.officeHours}</p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Store</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('services')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Buy &amp; Sell Games
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Contact Us
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Buy &amp; Sell Desk</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('enquiry')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Make an Enquiry
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('quote')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Request a Quote
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('portal')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Customer Portal
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Admin Dashboard
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-4">Storefront</h3>
          <address className="not-italic text-sm text-slate-400 space-y-2 leading-relaxed">
            <p>{settings.address}</p>
            <p>{settings.phonePrimary}</p>
            <p>{settings.officialEmail}</p>
          </address>
          <div className="mt-4 flex items-center gap-4 text-xs font-medium text-slate-400">
            {settings.linkedinUrl && (
              <a
                href={settings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                LinkedIn
              </a>
            )}
            {settings.twitterUrl && (
              <a
                href={settings.twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                X / Twitter
              </a>
            )}
            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Facebook
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>
            &copy; {year} {settings.companyName}. All rights reserved.
          </span>
          <span>12-Month Disc &amp; Hardware Warranty · Certified Game Exchange</span>
        </div>
      </div>
    </footer>
  );
}
