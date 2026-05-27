export interface AIProductInfo {
  productName: string;
  brand: string;
  category: string;
  color: string;
  modelNumber: string;
  description: string;
  reviewSummary: string;
  fakeDetectionRisk: "Low" | "Medium" | "High";
  fakeDetectionTips: string;
  estimatedOriginalPrice: number;
}

export interface RetailerDeal {
  id: string;
  title: string;
  retailer: "Amazon" | "Flipkart" | "Myntra" | "Ajio" | "Nykaa" | "Meesho" | string;
  price: number;
  originalPrice: number;
  discount: string;
  deliveryEstimate: string;
  rating: number;
  reviewsCount: number;
  imageUrl: string;
  buyUrl: string;
  tag?: "cheapest" | "fastest" | "highest-rated" | null;
}

export interface RecommendationInsight {
  status: "overpriced" | "fair-price" | "good-deal";
  message: string;
  alternatives: {
    name: string;
    price: number;
    retailer: string;
    buyUrl: string;
  }[];
}

export interface PriceHistoryPoint {
  date: string;
  price: number;
}

export interface PriceAlert {
  id: string;
  userId: string;
  productName: string;
  brand: string;
  initialPrice: number;
  targetPrice: number;
  currentPrice: number;
  imageUrl: string;
  retailer: string;
  active: boolean;
  createdAt: string;
}

export interface WishlistItem {
  id: string;
  userId: string;
  productName: string;
  brand: string;
  price: number;
  retailer: string;
  imageUrl: string;
  originalImageUrl: string;
  url: string;
  createdAt: string;
}

export interface SearchHistoryItem {
  id: string;
  userId: string;
  productName: string;
  brand: string;
  category: string;
  color: string;
  description: string;
  imageUrl: string;
  timestamp: string;
  aiProductInfo: AIProductInfo;
  deals: RetailerDeal[];
  insights: RecommendationInsight;
  priceHistory: PriceHistoryPoint[];
}

export interface AdminStats {
  totalUsers: number;
  totalSearches: number;
  totalPriceAlerts: number;
  apiUsageLimit: number;
  apiUsageCount: number;
  trendingProducts: {
    productName: string;
    count: number;
    imageUrl: string;
  }[];
  categoryDistribution: {
    category: string;
    count: number;
  }[];
}

export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  rate: number;
}

