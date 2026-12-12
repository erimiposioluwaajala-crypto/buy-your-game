import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, signInWithGoogle, signOutAccount } from '../lib/firebase';
import {
  checkIsAdminUser,
  ensureCustomerProfile,
  fetchPublicCorporateContent,
} from '../lib/firestoreApi';
import {
  DEFAULT_GAME_CATALOG,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from '../data/defaults';
import type {
  BasketItem,
  CustomerProfile,
  GameListing,
  PageRoute,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types/corporate';

export interface FormPrefillDraft {
  service?: string;
  subject?: string;
  message?: string;
  quantity?: string;
  budget?: string;
}

interface AppContextValue {
  route: PageRoute;
  navigate: (
    to: PageRoute,
    options?: { preselectedService?: string; prefill?: FormPrefillDraft }
  ) => void;
  preselectedService: string;
  setPreselectedService: (serviceTitle: string) => void;
  prefillDraft: FormPrefillDraft | null;
  setPrefillDraft: React.Dispatch<React.SetStateAction<FormPrefillDraft | null>>;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  customerProfile: CustomerProfile | null;
  setCustomerProfile: React.Dispatch<React.SetStateAction<CustomerProfile | null>>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  settings: SiteSettings;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  services: ServiceItem[];
  setServices: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
  gameCatalog: GameListing[];
  basket: BasketItem[];
  addToBasket: (game: GameListing, mode: 'buy' | 'sell') => void;
  updateBasketQty: (gameId: string, mode: 'buy' | 'sell', quantity: number) => void;
  clearBasket: () => void;
  testimonials: TestimonialItem[];
  reloadPublicContent: () => Promise<void>;
  mapsQuotaExceeded: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

function routeFromHashOrPath(): PageRoute {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const valid: PageRoute[] = [
    'home',
    'about',
    'services',
    'enquiry',
    'quote',
    'portal',
    'contact',
    'admin',
  ];
  if (valid.includes(path as PageRoute)) {
    return path as PageRoute;
  }
  return 'home';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<PageRoute>(routeFromHashOrPath);
  const [preselectedService, setPreselectedService] = useState<string>('');
  const [prefillDraft, setPrefillDraft] = useState<FormPrefillDraft | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [gameCatalog] = useState<GameListing[]>(DEFAULT_GAME_CATALOG);
  const [basket, setBasket] = useState<BasketItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  const reloadPublicContent = async () => {
    const content = await fetchPublicCorporateContent();
    setSettings(content.settings);
    setServices(content.services);
    setTestimonials(content.testimonials);
  };

  useEffect(() => {
    reloadPublicContent();
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setRoute(routeFromHashOrPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const [adminFlag, profile] = await Promise.all([
          checkIsAdminUser(currentUser.uid, currentUser.email, currentUser.emailVerified),
          ensureCustomerProfile({
            uid: currentUser.uid,
            fullName: currentUser.displayName || 'Registered Customer',
            email: currentUser.email || '',
          }),
        ]);
        setIsAdmin(adminFlag);
        setCustomerProfile(profile);
      } else {
        setIsAdmin(false);
        setCustomerProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const navigate = (
    to: PageRoute,
    options?: { preselectedService?: string; prefill?: FormPrefillDraft }
  ) => {
    if (options?.preselectedService) {
      setPreselectedService(options.preselectedService);
    }
    if (options?.prefill) {
      setPrefillDraft(options.prefill);
      if (options.prefill.service) {
        setPreselectedService(options.prefill.service);
      }
    }
    setRoute(to);
    const targetUrl = to === 'home' ? '/' : `/${to}`;
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToBasket = (game: GameListing, mode: 'buy' | 'sell') => {
    setBasket((prev) => {
      const idx = prev.findIndex((i) => i.game.id === game.id && i.mode === mode);
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: Math.min(20, item.quantity + 1) } : item
        );
      }
      return [...prev, { game, mode, quantity: 1 }];
    });
  };

  const updateBasketQty = (gameId: string, mode: 'buy' | 'sell', quantity: number) => {
    setBasket((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => !(item.game.id === gameId && item.mode === mode));
      }
      return prev.map((item) =>
        item.game.id === gameId && item.mode === mode
          ? { ...item, quantity: Math.min(20, quantity) }
          : item
      );
    });
  };

  const clearBasket = () => setBasket([]);

  const loginWithGoogle = async () => {
    await signInWithGoogle();
  };

  const logout = async () => {
    await signOutAccount();
  };

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        preselectedService,
        setPreselectedService,
        prefillDraft,
        setPrefillDraft,
        authReady,
        user,
        isAdmin,
        customerProfile,
        setCustomerProfile,
        loginWithGoogle,
        logout,
        settings,
        setSettings,
        services,
        setServices,
        gameCatalog,
        basket,
        addToBasket,
        updateBasketQty,
        clearBasket,
        testimonials,
        reloadPublicContent,
        mapsQuotaExceeded,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
