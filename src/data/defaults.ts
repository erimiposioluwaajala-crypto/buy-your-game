import type {
  GameListing,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types/corporate';

export const HERO_IMAGE_URL = '/src/assets/images/hero_game_store_banner_1797072437464.jpg';
export const ABOUT_TEAM_IMAGE_URL = '/src/assets/images/about_game_shop_team_1797072438351.jpg';

export const IMG_GAME_BUY_SELL = '/src/assets/images/game_buy_sell_trade_1797072436315.jpg';
export const IMG_CONSOLE_HARDWARE = '/src/assets/images/console_hardware_sales_1797072438275.jpg';
export const IMG_RETRO_COLLECTORS = '/src/assets/images/retro_cartridges_collectors_1797072437367.jpg';
export const IMG_TRADE_VALUATION = '/src/assets/images/bulk_trade_in_valuation_1797072440358.jpg';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: 'Level One Game Exchange',
  tagline: 'Buy, Sell & Trade Video Games, Consoles & Collector Editions',
  welcomeTitle: 'Buy Certified Games. Sell Your Collection for Instant Cash.',
  welcomeSubtitle:
    'We buy and sell PlayStation, Nintendo Switch, Xbox, and classic retro cartridges with transparent upfront pricing, ultrasonic disc inspection, and same-day trade-in payouts.',
  introHeading: 'A Trusted Marketplace Built by Dedicated Game Specialists',
  introBody:
    'Founded in 2014, Level One Game Exchange operates as an independent video game retail and trade-in business serving everyday players, hardware upgraders, and rare cartridge collectors. Every pre-owned disc, cartridge, and console undergoes multi-point diagnostics and carries our 12-month hardware and playability guarantee.',
  aboutBackground:
    'Level One Game Exchange began as a neighborhood cartridge repair and swap counter with a simple rule: publish honest buy prices and fair cash trade-in offers upfront. Over the past decade we expanded into a full multi-platform game retailer handling current-gen releases, refurbished consoles, collector steelbooks, and bulk library buyouts.',
  mission:
    'To give gamers the fairest cash value when selling their games and reliable, tested physical media and hardware at honest retail prices.',
  vision:
    'To be the most trusted independent destination for buying, selling, and preserving physical video games across every console generation.',
  goals: [
    'Publish transparent upfront buy prices and cash trade-in rates on every active title.',
    'Inspect, clean, and benchmark 100% of traded-in discs, cartridges, and consoles before resale.',
    'Issue trade-in quotes within 24 hours and complete cash or store-credit payouts on verification.',
    'Provide simple digital tracking for every buy order, trade-in batch, and bulk lot enquiry.',
  ],
  coreValues: [
    {
      title: 'Upfront Price Transparency',
      description: 'No surprise markdowns at the counter—every condition tier has a clear cash and store-credit rate.',
    },
    {
      title: '100% Tested Guarantee',
      description: 'Every cartridge pin, Blu-ray disc surface, controller thumbstick, and HDMI port is verified prior to sale.',
    },
    {
      title: 'Authentic Hardware & Media',
      description: 'Strict board-level verification on retro cartridges and collector editions to prevent reproduction fakes.',
    },
    {
      title: 'Fast Payouts & Fair Trade',
      description: 'Receive instant cash transfer or a 20% bonus in store credit toward your next game or console.',
    },
  ],
  achievements: [
    {
      year: '2025',
      metric: '18,500+',
      title: 'Games Bought & Sold',
      description: 'Certified titles traded across PlayStation, Nintendo, Xbox, and classic retro platforms.',
    },
    {
      year: '2024',
      metric: '24 Hours',
      title: 'Trade-In Quote Turnaround',
      description: 'Rapid cash and store-credit valuations for individual titles and bulk collections.',
    },
    {
      year: '2023',
      metric: '12 Months',
      title: 'Disc & Console Warranty',
      description: 'Full playability and hardware coverage backed by our in-house repair bench.',
    },
    {
      year: '2022',
      metric: '99.4%',
      title: 'Verified Seller Payout Accuracy',
      description: 'Consistent condition grading and same-day bank transfers upon intake verification.',
    },
  ],
  whyChooseUs: [
    {
      title: 'Instant Cash or +20% Store Credit',
      description: 'Sell individual discs or an entire console library for fast bank payout or higher trade-in credit.',
      metric: '+20% Credit',
    },
    {
      title: 'Ultrasonic Cleaning & Play Testing',
      description: 'Pre-owned discs are resurfaced where needed and boot-tested before hitting our shelves.',
      metric: '100% Tested',
    },
    {
      title: 'Bulk Collection & Estate Buyouts',
      description: 'Selling 20+ games or multiple consoles? Attach your inventory list for a tailored bulk cash quote.',
      metric: 'Bulk Quotes',
    },
    {
      title: 'Tracked Client Portal & Order Desk',
      description: 'Follow your buy reservations, trade-in inspection status, and official quotations in one place.',
      metric: '< 24 hrs',
    },
  ],
  teamMembers: [
    {
      name: 'Liam Gallagher',
      role: 'Founder & Head Buyer',
      division: 'Valuations & Bulk Acquisitions',
      bio: '14 years pricing modern and vintage video game libraries, wholesale lots, and sealed collector editions.',
    },
    {
      name: 'Maya Chen',
      role: 'Store Operations Lead',
      division: 'Retail Inventory & Customer Desk',
      bio: 'Manages daily storefront stock, online reservations, and 24-hour trade-in payout approvals.',
    },
    {
      name: 'Jordan Vance',
      role: 'Lead Hardware Technician',
      division: 'Console Refurbishment & QA',
      bio: 'Specialist in thermal repasting, HDMI port repair, controller drift calibration, and disc drive servicing.',
    },
    {
      name: 'Priya Nair',
      role: 'Retro & Collector Specialist',
      division: 'Authentication & Grading',
      bio: 'Verifies authentic SNES, N64, GameCube, PS1, and handheld cartridges down to PCB revision.',
    },
  ],
  address: '450 Bishopsgate Arcade, London EC2M 4AA, United Kingdom',
  phonePrimary: '+44 20 7946 0820',
  phoneSecondary: '+44 20 7946 0821',
  officialEmail: 'desk@levelonegameexchange.com',
  whatsappNumber: '+442079460820',
  officeHours: 'Monday – Saturday, 09:30 – 19:00 GMT',
  mapLat: 51.5176,
  mapLng: -0.0815,
  linkedinUrl: 'https://www.linkedin.com',
  twitterUrl: 'https://x.com',
  facebookUrl: 'https://www.facebook.com',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'svc-buy-games',
    title: 'Buy New & Pre-Owned Video Games',
    category: 'Buy Games',
    summary:
      'Shop tested PS5, Nintendo Switch, Xbox Series X, and PS4 physical games with verified case art and playability guarantee.',
    description:
      'Browse new releases and inspected pre-owned titles at competitive retail prices. Every pre-owned disc and cartridge is cleaned, verified with original cover art, and backed by our 12-month replacement warranty.',
    deliverables: [
      'Mint and sealed physical editions across major platforms',
      'Ultrasonic disc inspection and full boot verification',
      'Same-day in-store pickup or tracked padded courier shipping',
      '12-month playability guarantee on every purchase',
    ],
    imageUrl: IMG_GAME_BUY_SELL,
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'svc-sell-trade',
    title: 'Sell Games & Trade-In Cash Payouts',
    category: 'Sell & Trade-In',
    summary:
      'Turn unwanted games and accessories into instant cash or 20% bonus store credit with transparent item-by-item quotes.',
    description:
      'Send us your game list or bring your titles to the counter. Whether you are trading one recent release or selling a 100-game collection, we provide clear itemised valuations and same-day payouts after quick inspection.',
    deliverables: [
      'Upfront cash and +20% store-credit valuation offers',
      'Prepaid insured shipping labels for approved mail-in lots',
      'Fast 24-hour bulk inventory appraisal via file upload',
      'Same-day bank transfer or in-store instant payout',
    ],
    imageUrl: IMG_TRADE_VALUATION,
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'svc-consoles-hardware',
    title: 'Consoles, Handhelds & Pro Controllers',
    category: 'Consoles & Hardware',
    summary:
      'Buy certified pre-owned consoles or trade in your current PlayStation, Switch, or Xbox hardware toward an upgrade.',
    description:
      'All pre-owned consoles are stripped down, dust-cleaned, thermally tested under load, and paired with genuine tested controllers. Upgrade seamlessly by trading your older system straight toward current-gen hardware.',
    deliverables: [
      'Full thermal stress test, port inspection, and factory reset',
      'Zero-drift verified controllers and original power cabling',
      'Direct console-for-console upgrade trade-in credit',
      '12-month hardware warranty on every certified system',
    ],
    imageUrl: IMG_CONSOLE_HARDWARE,
    featured: true,
    sortOrder: 3,
  },
  {
    id: 'svc-retro-collectors',
    title: 'Retro Cartridges & Collector Editions',
    category: 'Retro & Classics',
    summary:
      'Authenticated vintage cartridges, steelbooks, and boxed classics sourced and appraised for serious collectors.',
    description:
      'From NES, SNES, and N64 cartridges to PlayStation 1 black-label classics and sealed steelbook editions, our specialists inspect board authenticity, battery saves, and box condition so buyers and sellers trade with confidence.',
    deliverables: [
      'Genuine OEM PCB inspection and save-battery replacement',
      'Protective archival acrylic cases for boxed collector items',
      'Private sourcing requests for hard-to-find titles',
      'Competitive collector buyouts for complete-in-box libraries',
    ],
    imageUrl: IMG_RETRO_COLLECTORS,
    featured: true,
    sortOrder: 4,
  },
];

export const DEFAULT_GAME_CATALOG: GameListing[] = [
  {
    id: 'game-ps5-astro',
    sku: 'PS5-AST-01',
    title: 'Astro Bot (Physical Edition)',
    platform: 'PS5',
    genre: 'Platformer',
    condition: 'Mint Pre-Owned',
    buyPrice: 44.99,
    sellCashOffer: 26.0,
    sellCreditOffer: 31.5,
    stockCount: 7,
    imageUrl: IMG_GAME_BUY_SELL,
  },
  {
    id: 'game-ps5-elden',
    sku: 'PS5-ELD-02',
    title: 'Elden Ring: Shadow of the Erdtree Edition',
    platform: 'PS5',
    genre: 'Action RPG',
    condition: 'Brand New Sealed',
    buyPrice: 54.99,
    sellCashOffer: 32.0,
    sellCreditOffer: 38.5,
    stockCount: 5,
    imageUrl: IMG_GAME_BUY_SELL,
  },
  {
    id: 'game-ps5-gow',
    sku: 'PS5-GOW-03',
    title: 'God of War Ragnarök',
    platform: 'PS5',
    genre: 'Action Adventure',
    condition: 'Mint Pre-Owned',
    buyPrice: 36.99,
    sellCashOffer: 20.0,
    sellCreditOffer: 24.0,
    stockCount: 9,
    imageUrl: IMG_GAME_BUY_SELL,
  },
  {
    id: 'game-nsw-zelda',
    sku: 'NSW-ZEL-04',
    title: 'The Legend of Zelda: Tears of the Kingdom',
    platform: 'Nintendo Switch',
    genre: 'Adventure',
    condition: 'Mint Pre-Owned',
    buyPrice: 46.99,
    sellCashOffer: 29.0,
    sellCreditOffer: 35.0,
    stockCount: 8,
    imageUrl: IMG_GAME_BUY_SELL,
  },
  {
    id: 'game-nsw-mk8',
    sku: 'NSW-MK8-05',
    title: 'Mario Kart 8 Deluxe',
    platform: 'Nintendo Switch',
    genre: 'Racing',
    condition: 'Mint Pre-Owned',
    buyPrice: 42.99,
    sellCashOffer: 27.0,
    sellCreditOffer: 32.5,
    stockCount: 11,
    imageUrl: IMG_GAME_BUY_SELL,
  },
  {
    id: 'game-nsw-metroid',
    sku: 'NSW-MET-06',
    title: 'Metroid Dread',
    platform: 'Nintendo Switch',
    genre: 'Action Platformer',
    condition: 'Tested Complete',
    buyPrice: 37.99,
    sellCashOffer: 21.0,
    sellCreditOffer: 25.5,
    stockCount: 4,
    imageUrl: IMG_GAME_BUY_SELL,
  },
  {
    id: 'game-xbx-forza',
    sku: 'XBX-FH5-07',
    title: 'Forza Horizon 5',
    platform: 'Xbox Series X',
    genre: 'Racing',
    condition: 'Mint Pre-Owned',
    buyPrice: 34.99,
    sellCashOffer: 18.5,
    sellCreditOffer: 22.0,
    stockCount: 6,
    imageUrl: IMG_GAME_BUY_SELL,
  },
  {
    id: 'game-xbx-halo',
    sku: 'XBX-HAL-08',
    title: 'Halo Infinite Steelbook Edition',
    platform: 'Xbox Series X',
    genre: 'FPS',
    condition: 'Tested Complete',
    buyPrice: 28.99,
    sellCashOffer: 14.0,
    sellCreditOffer: 17.0,
    stockCount: 3,
    imageUrl: IMG_RETRO_COLLECTORS,
  },
  {
    id: 'game-ret-chrono',
    sku: 'RET-CT-09',
    title: 'Chrono Trigger (SNES Cartridge, Authenticated)',
    platform: 'Retro & Classics',
    genre: 'Classic RPG',
    condition: 'Tested Complete',
    buyPrice: 189.0,
    sellCashOffer: 125.0,
    sellCreditOffer: 150.0,
    stockCount: 1,
    imageUrl: IMG_RETRO_COLLECTORS,
  },
  {
    id: 'game-ret-pokemon',
    sku: 'RET-PKR-10',
    title: 'Pokémon Red Version (New Save Battery)',
    platform: 'Retro & Classics',
    genre: 'Handheld RPG',
    condition: 'Tested Complete',
    buyPrice: 68.0,
    sellCashOffer: 42.0,
    sellCreditOffer: 50.5,
    stockCount: 2,
    imageUrl: IMG_RETRO_COLLECTORS,
  },
  {
    id: 'game-con-ps5',
    sku: 'CON-PS5-11',
    title: 'PlayStation 5 Slim 1TB Disc Edition (Certified)',
    platform: 'Consoles',
    genre: 'Home Console',
    condition: 'Tested Complete',
    buyPrice: 419.0,
    sellCashOffer: 285.0,
    sellCreditOffer: 340.0,
    stockCount: 4,
    imageUrl: IMG_CONSOLE_HARDWARE,
  },
  {
    id: 'game-con-oled',
    sku: 'CON-NSW-12',
    title: 'Nintendo Switch OLED Model + Dock (Certified)',
    platform: 'Consoles',
    genre: 'Handheld / Hybrid',
    condition: 'Mint Pre-Owned',
    buyPrice: 249.0,
    sellCashOffer: 165.0,
    sellCreditOffer: 198.0,
    stockCount: 5,
    imageUrl: IMG_CONSOLE_HARDWARE,
  },
];

export const DEFAULT_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    clientName: 'Marcus Vance',
    role: 'Collector & Seller',
    organization: 'London, UK',
    quote:
      'Sold 28 Switch and PS5 games along with my spare console. I uploaded my spreadsheet through the enquiry desk and received a clear line-by-line payout quote the next morning—bank transfer arrived the same afternoon they inspected the box.',
    outcomeMetric: '$940 Cash Paid in 24 Hours',
  },
  {
    id: 'test-2',
    clientName: 'Hannah Brooks',
    role: 'Verified Buyer',
    organization: 'Manchester, UK',
    quote:
      'Every pre-owned disc I bought looked spotless and came in an intact original case. Knowing their technicians test every cartridge and console gives me peace of mind compared to random auction listings.',
    outcomeMetric: '12 Orders · Zero Defective Discs',
  },
  {
    id: 'test-3',
    clientName: 'Tariq Patel',
    role: 'Retro Enthusiast',
    organization: 'Birmingham, UK',
    quote:
      'Used the store-credit trade-in bonus to swap a stack of Xbox titles for an authenticated SNES cartridge and a certified Switch OLED. Fair pricing on both sides of the counter.',
    outcomeMetric: '+20% Store Credit Upgrade',
  },
];
