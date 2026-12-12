import { useState } from 'react';
import { ArrowRight, Gamepad2, Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_IMAGE_URL } from '../data/defaults';
import type { GameListing } from '../types/corporate';

function CatalogImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full aspect-[4/3] bg-slate-100 border-b border-slate-200 flex items-center justify-center">
        <Gamepad2 className="w-8 h-8 text-slate-400" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full aspect-[4/3] object-cover border-b border-slate-200"
    />
  );
}

export function HomePage() {
  const { settings, services, gameCatalog, testimonials, navigate } = useApp();
  const [heroFailed, setHeroFailed] = useState(false);
  const featuredServices = services.slice(0, 4);
  const featuredGames = [
    gameCatalog[0],
    gameCatalog[3],
    gameCatalog[8],
    gameCatalog[10],
  ].filter(Boolean) as GameListing[];

  const handleQuickBuy = (game: GameListing) => {
    navigate('enquiry', {
      prefill: {
        service: 'Buy New & Pre-Owned Video Games',
        subject: `Order Reservation: ${game.title} (${game.platform})`,
        budget: `$${game.buyPrice.toFixed(2)}`,
        message: `I would like to buy 1x ${game.title} (${game.platform}, ${game.condition}, SKU ${game.sku}) listed at $${game.buyPrice.toFixed(2)}. Please confirm availability and shipping or pickup options.`,
      },
    });
  };

  const handleQuickSell = (game: GameListing) => {
    navigate('quote', {
      prefill: {
        service: 'Sell Games & Trade-In Cash Payouts',
        quantity: '1 title',
        budget: `$${game.sellCashOffer.toFixed(2)} Cash / $${game.sellCreditOffer.toFixed(2)} Credit`,
        message: `I would like to sell / trade in 1x ${game.title} (${game.platform}, SKU ${game.sku}). Listed cash offer: $${game.sellCashOffer.toFixed(2)} / Store credit: $${game.sellCreditOffer.toFixed(2)}.`,
      },
    });
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative bg-slate-950 text-white overflow-hidden">
        {!heroFailed && (
          <img
            src={HERO_IMAGE_URL}
            alt={`${settings.companyName} Buy and Sell Counter`}
            referrerPolicy="no-referrer"
            onError={() => setHeroFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-950/78 to-slate-900/45"
        />

        <div className="relative max-w-7xl mx-auto px-6 py-24 lg:py-32">
          <div className="max-w-3xl space-y-6">
            <p className="text-sm font-medium text-blue-300 tracking-wide">
              {settings.tagline}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.08] text-balance">
              {settings.welcomeTitle}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              {settings.welcomeSubtitle}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('enquiry')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Make an Enquiry</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('quote')}
                className="inline-flex items-center px-6 py-3 text-sm font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Request a Quote
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="inline-flex items-center px-5 py-3 text-sm font-medium text-white border border-white/30 rounded-lg hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Contact Us
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Key Proof Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
          {settings.achievements.slice(0, 4).map((item) => (
            <div key={item.title} className="space-y-1">
              <div className="font-mono text-2xl sm:text-3xl font-semibold text-slate-900 tabular-nums">
                {item.metric}
              </div>
              <div className="text-sm font-medium text-slate-700">{item.title}</div>
              <div className="text-xs text-slate-500">Verified {item.year}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Buy & Sell Games Exchange */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-blue-700">Live Buy &amp; Sell Prices</div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Featured Games &amp; Consoles In Stock
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Browse Full Buy &amp; Sell Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredGames.map((game) => (
              <article
                key={game.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between hover:-translate-y-0.5 transition-transform"
              >
                <div>
                  <CatalogImage src={game.imageUrl} alt={game.title} />
                  <div className="p-5 space-y-2.5">
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>{game.platform}</span>
                      <span aria-hidden="true">·</span>
                      <span>{game.condition}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-900 leading-snug">
                      {game.title}
                    </h3>
                    <div className="pt-1 grid grid-cols-2 gap-3 text-xs border-t border-slate-100">
                      <div>
                        <div className="text-slate-500">Buy Price</div>
                        <div className="font-mono text-base font-bold text-slate-900 tabular-nums">
                          ${game.buyPrice.toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500">We Pay Cash</div>
                        <div className="font-mono text-base font-bold text-emerald-700 tabular-nums">
                          ${game.sellCashOffer.toFixed(2)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickBuy(game)}
                    className="px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    Buy Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickSell(game)}
                    className="px-3 py-2 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Sell Copy
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Brief Business Introduction */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-medium text-blue-700">About Our Exchange</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              {settings.introHeading}
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <p className="text-base text-slate-600 leading-relaxed">{settings.introBody}</p>
            <div className="flex flex-wrap items-center gap-6 pt-2 text-sm">
              <button
                type="button"
                onClick={() => navigate('about')}
                className="inline-flex items-center gap-2 font-semibold text-slate-900 hover:text-blue-700 transition-colors cursor-pointer"
              >
                <span>Meet Our Specialists &amp; Store Standards</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Our Services Section */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-blue-700">Buy, Sell &amp; Refurbish</div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Game Retail &amp; Trade-In Services
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explore Catalog &amp; Services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredServices.map((service, index) => (
              <article
                key={service.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <CatalogImage src={service.imageUrl} alt={service.title} />
                  <div className="p-6 sm:p-8 space-y-3">
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-mono tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{service.category}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-900">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{service.summary}</p>
                  </div>
                </div>
                <div className="px-6 sm:px-8 pb-6 sm:pb-8 pt-2 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('enquiry', { preselectedService: service.title })}
                    className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    Make Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('services')}
                    className="px-4 py-2 text-sm font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Learn More
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium text-blue-700">Why Gamers Choose Us</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Fair Trade-In Payouts &amp; Certified Quality
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {settings.whyChooseUs.map((item, idx) => (
              <div
                key={item.title}
                className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono tabular-nums">0{idx + 1}</span>
                    <span className="font-mono font-semibold text-blue-700 tabular-nums">
                      {item.metric}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-2">
            <div className="text-xs font-medium text-blue-700">Player &amp; Seller Reviews</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Trusted by Buyers, Sellers &amp; Collectors
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="bg-white border border-slate-200 rounded-xl p-7 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  {t.outcomeMetric && (
                    <div className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                      {t.outcomeMetric}
                    </div>
                  )}
                  <p className="text-sm text-slate-700 leading-relaxed">“{t.quote}”</p>
                </div>
                <footer className="pt-4 border-t border-slate-200">
                  <div className="text-sm font-semibold text-slate-900">{t.clientName}</div>
                  <div className="text-xs text-slate-500">
                    {t.role} · {t.organization}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Information & Final CTA */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-balance">
              Ready to Buy a Classic or Sell Your Game Collection?
            </h2>
            <p className="text-slate-300 text-base leading-relaxed max-w-xl">
              Submit a game order or trade-in enquiry with photos or an inventory list, or request
              an instant cash quotation for your discs, cartridges, and consoles.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('enquiry')}
                className="px-6 py-3 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
              >
                Make an Enquiry
              </button>
              <button
                type="button"
                onClick={() => navigate('quote')}
                className="px-6 py-3 text-sm font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Request a Quote
              </button>
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="px-5 py-3 text-sm font-medium text-white border border-slate-700 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Contact Us
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-800/70 border border-slate-700 rounded-xl p-7 space-y-4">
            <h3 className="font-display text-base font-semibold text-white">
              Direct Storefront Counter
            </h3>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-1" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="tabular-nums">{settings.phonePrimary}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{settings.officialEmail}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
