import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Gamepad2,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateBasketSummary,
  filterGameCatalog,
  formatBasketSummaryText,
} from '../utils/validation';
import type { ServiceItem } from '../types/corporate';

const PLATFORMS = ['All', 'PS5', 'Nintendo Switch', 'Xbox Series X', 'Retro & Classics', 'Consoles'];

function CatalogCardImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full aspect-[4/3] bg-slate-100 border-b border-slate-200 flex items-center justify-center">
        <Gamepad2 className="w-9 h-9 text-slate-400" />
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

export function ServicesPage() {
  const {
    gameCatalog,
    basket,
    addToBasket,
    updateBasketQty,
    clearBasket,
    services,
    navigate,
  } = useApp();

  const [selectedPlatform, setSelectedPlatform] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);

  const filteredGames = filterGameCatalog(gameCatalog, {
    platform: selectedPlatform,
    search: searchQuery,
  });

  const basketSummary = calculateBasketSummary(basket);

  const categories = ['All', ...Array.from(new Set(services.map((s) => s.category)))];
  const filteredServices =
    selectedCategory === 'All'
      ? services
      : services.filter((s) => s.category === selectedCategory);

  const handleCheckoutEnquiry = () => {
    const details = formatBasketSummaryText(basket);
    const hasSell = basketSummary.sellCount > 0;
    const hasBuy = basketSummary.buyCount > 0;
    const service =
      hasSell && !hasBuy
        ? 'Sell Games & Trade-In Cash Payouts'
        : 'Buy New & Pre-Owned Video Games';
    navigate('enquiry', {
      prefill: {
        service,
        subject: `Game Exchange Order (${basketSummary.buyCount} Buy / ${basketSummary.sellCount} Sell)`,
        message: `Please process the following items from my Buy & Sell Basket:\n\n${details}`,
      },
    });
  };

  const handleRequestTradeQuote = () => {
    const details = formatBasketSummaryText(basket);
    navigate('quote', {
      prefill: {
        service: 'Sell Games & Trade-In Cash Payouts',
        quantity: `${basketSummary.totalItems} item(s)`,
        budget:
          basketSummary.sellCashTotal > 0
            ? `$${basketSummary.sellCashTotal.toFixed(2)} Cash / $${basketSummary.sellCreditTotal.toFixed(2)} Credit`
            : `$${basketSummary.buyTotal.toFixed(2)}`,
        message: `Please issue an official quote for these items:\n\n${details}`,
      },
    });
  };

  return (
    <div className="bg-slate-50 min-h-screen py-16">
      <div className="max-w-7xl mx-auto px-6 space-y-16">
        {/* Live Buy & Sell Game Catalog */}
        <section className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <div className="text-xs font-medium text-blue-700">Live Game Inventory &amp; Trade-In Rates</div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
                Buy Certified Games or Sell Yours Today
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">
                Every listing displays both our retail Buy Price and what we pay you in Cash or Store
                Credit. Build a Buy or Trade-In Basket below and submit directly to our counter.
              </p>
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Search games by title, SKU, or genre"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search game title or SKU..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
              />
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Filter games by platform"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit"
          >
            {PLATFORMS.map((platform) => (
              <button
                key={platform}
                type="button"
                role="tab"
                aria-selected={selectedPlatform === platform}
                onClick={() => setSelectedPlatform(platform)}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedPlatform === platform
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {platform}
              </button>
            ))}
          </div>

          {/* Interactive Buy & Sell Basket Summary Bar */}
          {basket.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5 h-5 text-blue-700" />
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Your Buy &amp; Sell Basket ({basketSummary.totalItems} items)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={clearBasket}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Basket</span>
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {basket.map((item) => (
                  <div
                    key={`${item.game.id}-${item.mode}`}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <span className="font-semibold text-slate-900">
                        {item.mode === 'buy' ? 'BUY' : 'SELL'}: {item.game.title}
                      </span>
                      <div className="text-xs text-slate-500">
                        {item.game.platform} ·{' '}
                        {item.mode === 'buy'
                          ? `$${item.game.buyPrice.toFixed(2)} each`
                          : `$${item.game.sellCashOffer.toFixed(2)} cash / $${item.game.sellCreditOffer.toFixed(2)} credit each`}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center border border-slate-300 rounded-lg">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.game.title}`}
                          onClick={() =>
                            updateBasketQty(item.game.id, item.mode, item.quantity - 1)
                          }
                          className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 font-mono text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.game.title}`}
                          onClick={() =>
                            updateBasketQty(item.game.id, item.mode, item.quantity + 1)
                          }
                          className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-6 text-sm">
                  {basketSummary.buyCount > 0 && (
                    <div>
                      <span className="text-slate-500">Buy Total: </span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums">
                        ${basketSummary.buyTotal.toFixed(2)}
                      </span>
                    </div>
                  )}
                  {basketSummary.sellCount > 0 && (
                    <div>
                      <span className="text-slate-500">We Pay You: </span>
                      <span className="font-mono font-bold text-emerald-700 tabular-nums">
                        ${basketSummary.sellCashTotal.toFixed(2)} Cash
                      </span>
                      <span className="text-slate-400 mx-1.5">/</span>
                      <span className="font-mono font-bold text-blue-700 tabular-nums">
                        ${basketSummary.sellCreditTotal.toFixed(2)} Credit
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleRequestTradeQuote}
                    className="px-4 py-2 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Request Official Quote
                  </button>
                  <button
                    type="button"
                    onClick={handleCheckoutEnquiry}
                    className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-600 cursor-pointer"
                  >
                    <span>Submit Order / Trade-In Enquiry</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {filteredGames.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No titles matched your filter. Try another platform or submit a custom sourcing enquiry.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredGames.map((game) => (
                <article
                  key={game.id}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <CatalogCardImage src={game.imageUrl} alt={game.title} />
                    <div className="p-6 space-y-3">
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span>{game.platform}</span>
                        <span aria-hidden="true">·</span>
                        <span>{game.condition}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{game.stockCount} in stock</span>
                      </div>
                      <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                        {game.title}
                      </h2>
                      <div className="text-xs text-slate-500">
                        {game.genre} · SKU <span className="font-mono">{game.sku}</span>
                      </div>

                      <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
                        <div>
                          <div className="text-slate-500">Buy Price</div>
                          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            ${game.buyPrice.toFixed(2)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">Sell (Cash)</div>
                          <div className="font-mono text-sm font-bold text-emerald-700 tabular-nums">
                            ${game.sellCashOffer.toFixed(2)}
                          </div>
                        </div>
                        <div>
                          <div className="text-slate-500">Trade Credit</div>
                          <div className="font-mono text-sm font-bold text-blue-700 tabular-nums">
                            ${game.sellCreditOffer.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-1 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => addToBasket(game, 'buy')}
                      className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      Buy (${game.buyPrice.toFixed(2)})
                    </button>
                    <button
                      type="button"
                      onClick={() => addToBasket(game, 'sell')}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Sell (${game.sellCashOffer.toFixed(2)})
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Store Services & Trade-In Programs */}
        <section className="pt-12 border-t border-slate-200 space-y-10">
          <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <div className="text-xs font-medium text-blue-700">Specialist Services</div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Store Programs, Bulk Buyouts &amp; Console Testing
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter services by category"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg shrink-0"
            >
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === category
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredServices.map((service, index) => (
              <article
                key={service.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <CatalogCardImage src={service.imageUrl} alt={service.title} />
                  <div className="p-7 space-y-4">
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-mono tabular-nums">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{service.category}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900">
                      {service.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>
                  </div>
                </div>

                <div className="px-7 pb-7 pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveService(service)}
                    className="px-4 py-2 text-sm font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Learn More
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('enquiry', { preselectedService: service.title })}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                  >
                    <span>Make Enquiry</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Service Details Modal */}
      {activeService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-medium text-blue-700">{activeService.category}</div>
                <h2
                  id="service-modal-title"
                  className="font-display text-2xl font-bold text-slate-900"
                >
                  {activeService.title}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close service details"
                onClick={() => setActiveService(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {activeService.description}
            </p>

            {activeService.deliverables && activeService.deliverables.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <h3 className="text-sm font-semibold text-slate-900">What Is Included</h3>
                <ul className="space-y-2.5">
                  {activeService.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  const title = activeService.title;
                  setActiveService(null);
                  navigate('quote', { preselectedService: title });
                }}
                className="px-4 py-2 text-sm font-medium text-slate-800 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Request Quote
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = activeService.title;
                  setActiveService(null);
                  navigate('enquiry', { preselectedService: title });
                }}
                className="px-5 py-2 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-600 transition-colors cursor-pointer"
              >
                Make Enquiry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
