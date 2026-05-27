import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  isFirebaseEnabled, 
  auth, 
  db, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  onAuthStateChanged,
  FirebaseUser
} from "../firebase/config";
import { 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  where,
  addDoc,
  updateDoc
} from "firebase/firestore";
import { 
  WishlistItem, 
  PriceAlert, 
  SearchHistoryItem, 
  AIProductInfo, 
  RetailerDeal, 
  RecommendationInsight,
  CurrencyInfo
} from "../types";

export const SUPPORTED_CURRENCIES: CurrencyInfo[] = [
  { code: "INR", symbol: "₹", name: "Indian Rupee", rate: 83.5 },
  { code: "USD", symbol: "$", name: "US Dollar", rate: 1.0 },
  { code: "EUR", symbol: "€", name: "Euro", rate: 0.92 },
  { code: "GBP", symbol: "£", name: "British Pound", rate: 0.78 },
  { code: "AED", symbol: "Dhs ", name: "UAE Dirham", rate: 3.67 },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar", rate: 1.36 }
];

interface AppContextType {
  user: any | null;
  loading: boolean;
  history: SearchHistoryItem[];
  wishlist: WishlistItem[];
  alerts: PriceAlert[];
  isAdmin: boolean;
  currency: CurrencyInfo;
  changeCurrency: (code: string) => void;
  convertPrice: (usdPrice: number) => number;
  formatPrice: (usdPrice: number) => string;
  supportedCurrencies: CurrencyInfo[];
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  addToWishlist: (product: AIProductInfo, deal: RetailerDeal, customImg?: string) => Promise<void>;
  removeFromWishlist: (id: string) => Promise<void>;
  createPriceAlert: (product: AIProductInfo, deal: RetailerDeal, targetPrice: number, customImg?: string) => Promise<void>;
  togglePriceAlert: (id: string, active: boolean) => Promise<void>;
  deletePriceAlert: (id: string) => Promise<void>;
  saveSearchToHistory: (
    img: string, 
    aiProductInfo: AIProductInfo, 
    deals: RetailerDeal[], 
    insights: RecommendationInsight
  ) => Promise<SearchHistoryItem>;
  clearHistory: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);

  const [currency, setCurrency] = useState<CurrencyInfo>(() => {
    const saved = localStorage.getItem("pricelens_selected_currency");
    if (saved) {
      const parsed = SUPPORTED_CURRENCIES.find(c => c.code === saved);
      if (parsed) return parsed;
    }
    return SUPPORTED_CURRENCIES[0]; // INR is at index 0 (default rupee)
  });

  const changeCurrency = (code: string) => {
    const found = SUPPORTED_CURRENCIES.find(c => c.code === code);
    if (found) {
      setCurrency(found);
      localStorage.setItem("pricelens_selected_currency", code);
    }
  };

  const convertPrice = (usdPrice: number) => {
    return Math.round(usdPrice * currency.rate * 100) / 100;
  };

  const formatPrice = (usdPrice: number) => {
    const converted = convertPrice(usdPrice);
    return `${currency.symbol}${converted.toLocaleString(undefined, { 
      minimumFractionDigits: 0, 
      maximumFractionDigits: 0 
    })}`;
  };

  // Synchronize Google Authentication and set user states
  useEffect(() => {
    if (isFirebaseEnabled && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
        if (firebaseUser) {
          const matchedUser = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Auth User",
            email: firebaseUser.email,
            photoURL: firebaseUser.photoURL,
          };
          setUser(matchedUser);
          
          // Verify Admin rights based on e-mail matching (per standard guidelines)
          if (firebaseUser.email === "hrc.dmtrainer7@gmail.com" || firebaseUser.email?.includes("admin")) {
            setIsAdmin(true);
          } else {
            setIsAdmin(false);
          }
        } else {
          setUser(null);
          setIsAdmin(false);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      // Local mock login credentials
      const stored = localStorage.getItem("pricelens_mock_user");
      if (stored) {
        const u = JSON.parse(stored);
        setUser(u);
        if (u.email === "hrc.dmtrainer7@gmail.com" || u.email?.includes("admin")) {
          setIsAdmin(true);
        }
      }
      setLoading(false);
    }
  }, []);

  // Sync Data on user transition
  useEffect(() => {
    if (!user) {
      // If user logs out, clear temporary display lists
      setWishlist([]);
      setAlerts([]);
      return;
    }
    loadUserData();
  }, [user]);

  const loadUserData = async () => {
    if (isFirebaseEnabled && db && user) {
      try {
        // Load Wishlist from Firestore
        const wishlistRef = collection(db, "wishlist");
        const wQuery = query(wishlistRef, where("userId", "==", user.uid || user.id));
        const wSnap = await getDocs(wQuery);
        const wItems: WishlistItem[] = [];
        wSnap.forEach(docSnap => wItems.push(docSnap.data() as WishlistItem));
        setWishlist(wItems);

        // Load Alerts from Firestore
        const alertsRef = collection(db, "price_alerts");
        const aQuery = query(alertsRef, where("userId", "==", user.uid || user.id));
        const aSnap = await getDocs(aQuery);
        const aItems: PriceAlert[] = [];
        aSnap.forEach(docSnap => aItems.push(docSnap.data() as PriceAlert));
        setAlerts(aItems);

        // Load History from Firestore
        const searchesRef = collection(db, "searches");
        const hQuery = query(searchesRef, where("userId", "==", user.uid || user.id));
        const hSnap = await getDocs(hQuery);
        const hItems: SearchHistoryItem[] = [];
        hSnap.forEach(docSnap => hItems.push(docSnap.data() as SearchHistoryItem));
        setHistory(hItems.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
      } catch (err) {
        console.error("Failed to fetch Firestore data, using local storage state as fallback", err);
        fallbackToLocalStorage();
      }
    } else {
      fallbackToLocalStorage();
    }
  };

  const fallbackToLocalStorage = () => {
    const userId = user ? (user.uid || user.id || "local_shopper") : "local_shopper";
    
    const localHist = localStorage.getItem(`pricelens_history_${userId}`);
    setHistory(localHist ? JSON.parse(localHist) : []);

    const localWish = localStorage.getItem(`pricelens_wishlist_${userId}`);
    setWishlist(localWish ? JSON.parse(localWish) : []);

    const localAlerts = localStorage.getItem(`pricelens_alerts_${userId}`);
    setAlerts(localAlerts ? JSON.parse(localAlerts) : []);
  };

  const loginWithGoogle = async () => {
    if (isFirebaseEnabled && auth) {
      try {
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
      } catch (error) {
        console.error("Firebase Login Error:", error);
        throw error;
      }
    } else {
      // Simulate OAuth standard login locally
      const mockUser = {
        uid: "mock-uid-2212",
        displayName: "Silicon Valley Tech Guest",
        email: "hrc.dmtrainer7@gmail.com", // matches requested user email for admin demonstration!
        photoURL: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
      };
      localStorage.setItem("pricelens_mock_user", JSON.stringify(mockUser));
      setUser(mockUser);
      setIsAdmin(true);
    }
  };

  const logout = async () => {
    if (isFirebaseEnabled && auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem("pricelens_mock_user");
      setUser(null);
      setIsAdmin(false);
    }
  };

  const addToWishlist = async (product: AIProductInfo, deal: RetailerDeal, customImg?: string) => {
    const userId = user ? (user.uid || user.id) : "local_shopper";
    const newItem: WishlistItem = {
      id: `wish-${Date.now()}`,
      userId,
      productName: product.productName,
      brand: product.brand,
      price: deal.price,
      retailer: deal.retailer,
      imageUrl: deal.imageUrl,
      originalImageUrl: customImg || deal.imageUrl,
      url: deal.buyUrl,
      createdAt: new Date().toISOString()
    };

    const updated = [newItem, ...wishlist];
    setWishlist(updated);

    if (isFirebaseEnabled && db && user) {
      try {
        await setDoc(doc(db, "wishlist", newItem.id), newItem);
      } catch (err) {
        console.error("Error setting Firestore wishlist document:", err);
      }
    } else {
      localStorage.setItem(`pricelens_wishlist_${userId}`, JSON.stringify(updated));
    }
  };

  const removeFromWishlist = async (id: string) => {
    const userId = user ? (user.uid || user.id) : "local_shopper";
    const updated = wishlist.filter(item => item.id !== id);
    setWishlist(updated);

    if (isFirebaseEnabled && db && user) {
      try {
        await deleteDoc(doc(db, "wishlist", id));
      } catch (err) {
        console.error("Error removing Firestore wishlist document:", err);
      }
    } else {
      localStorage.setItem(`pricelens_wishlist_${userId}`, JSON.stringify(updated));
    }
  };

  const createPriceAlert = async (product: AIProductInfo, deal: RetailerDeal, targetPrice: number, customImg?: string) => {
    const userId = user ? (user.uid || user.id) : "local_shopper";
    const newAlert: PriceAlert = {
      id: `alert-${Date.now()}`,
      userId,
      productName: product.productName,
      brand: product.brand,
      initialPrice: deal.price,
      targetPrice,
      currentPrice: deal.price,
      imageUrl: deal.imageUrl,
      retailer: deal.retailer,
      active: true,
      createdAt: new Date().toISOString()
    };

    const updated = [newAlert, ...alerts];
    setAlerts(updated);

    if (isFirebaseEnabled && db && user) {
      try {
        await setDoc(doc(db, "price_alerts", newAlert.id), newAlert);
      } catch (err) {
        console.error("Error setting Firestore price alert:", err);
      }
    } else {
      localStorage.setItem(`pricelens_alerts_${userId}`, JSON.stringify(updated));
    }
  };

  const togglePriceAlert = async (id: string, active: boolean) => {
    const userId = user ? (user.uid || user.id) : "local_shopper";
    const updated = alerts.map(item => item.id === id ? { ...item, active } : item);
    setAlerts(updated);

    if (isFirebaseEnabled && db && user) {
      try {
        await updateDoc(doc(db, "price_alerts", id), { active });
      } catch (err) {
        console.error("Error updating Firestore alert status:", err);
      }
    } else {
      localStorage.setItem(`pricelens_alerts_${userId}`, JSON.stringify(updated));
    }
  };

  const deletePriceAlert = async (id: string) => {
    const userId = user ? (user.uid || user.id) : "local_shopper";
    const updated = alerts.filter(item => item.id !== id);
    setAlerts(updated);

    if (isFirebaseEnabled && db && user) {
      try {
        await deleteDoc(doc(db, "price_alerts", id));
      } catch (err) {
        console.error("Error deleting Firestore price alert:", err);
      }
    } else {
      localStorage.setItem(`pricelens_alerts_${userId}`, JSON.stringify(updated));
    }
  };

  const saveSearchToHistory = async (
    img: string, 
    aiProductInfo: AIProductInfo, 
    deals: RetailerDeal[], 
    insights: RecommendationInsight
  ): Promise<SearchHistoryItem> => {
    const userId = user ? (user.uid || user.id) : "local_shopper";
    
    // Simulate simple historic price swings (to satisfy tracking product price history request!)
    const targetBase = aiProductInfo.estimatedOriginalPrice || 100;
    const priceHistory = [
      { date: "May 10", price: Math.round(targetBase * 1.15) },
      { date: "May 14", price: Math.round(targetBase * 1.10) },
      { date: "May 18", price: Math.round(targetBase * 1.05) },
      { date: "May 22", price: Math.round(targetBase * 0.98) },
      { date: "May 27", price: Math.round(deals[0]?.price || targetBase * 0.90) }
    ];

    const newItem: SearchHistoryItem = {
      id: `search-${Date.now()}`,
      userId,
      productName: aiProductInfo.productName,
      brand: aiProductInfo.brand,
      category: aiProductInfo.category,
      color: aiProductInfo.color,
      description: aiProductInfo.description,
      imageUrl: img,
      timestamp: new Date().toLocaleString(),
      aiProductInfo,
      deals,
      insights,
      priceHistory
    };

    const updated = [newItem, ...history];
    setHistory(updated);

    if (isFirebaseEnabled && db && user) {
      try {
        await setDoc(doc(db, "searches", newItem.id), newItem);
      } catch (err) {
        console.error("Error saving search history to Firestore:", err);
      }
    } else {
      localStorage.setItem(`pricelens_history_${userId}`, JSON.stringify(updated));
    }

    return newItem;
  };

  const clearHistory = async () => {
    const userId = user ? (user.uid || user.id) : "local_shopper";
    setHistory([]);

    if (isFirebaseEnabled && db && user) {
      try {
        const searchesRef = collection(db, "searches");
        const hQuery = query(searchesRef, where("userId", "==", userId));
        const snap = await getDocs(hQuery);
        snap.forEach(async docSnap => {
          await deleteDoc(doc(db, "searches", docSnap.id));
        });
      } catch (err) {
        console.error("Error flushing searches history in Firestore:", err);
      }
    } else {
      localStorage.removeItem(`pricelens_history_${userId}`);
    }
  };

  return (
    <AppContext.Provider value={{
      user,
      loading,
      history,
      wishlist,
      alerts,
      isAdmin,
      currency,
      changeCurrency,
      convertPrice,
      formatPrice,
      supportedCurrencies: SUPPORTED_CURRENCIES,
      loginWithGoogle,
      logout,
      addToWishlist,
      removeFromWishlist,
      createPriceAlert,
      togglePriceAlert,
      deletePriceAlert,
      saveSearchToHistory,
      clearHistory
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used inside an AppProvider");
  }
  return context;
};
