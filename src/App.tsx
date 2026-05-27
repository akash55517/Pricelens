import React, { useState } from "react";
import { AppProvider, useApp } from "./components/AppContext";
import Header from "./components/Header";
import UploadSearch from "./components/UploadSearch";
import ComparisonResults from "./components/ComparisonResults";
import WishlistPage from "./components/WishlistPage";
import AdminPanel from "./components/AdminPanel";
import { 
  Camera, 
  Sparkles, 
  TrendingDown, 
  LayoutDashboard, 
  Heart, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck, 
  Tag, 
  Zap, 
  ShoppingBag,
  Info
} from "lucide-react";
import { AIProductInfo, RetailerDeal, RecommendationInsight } from "./types";

function AppContent() {
  const [currentTab, setTab] = useState<string>("landing");
  
  // Storage for the selected comparison products
  const [scannedImage, setScannedImage] = useState<string>("");
  const [aiProductInfo, setAiProductInfo] = useState<AIProductInfo | null>(null);
  const [retailerDeals, setRetailerDeals] = useState<RetailerDeal[]>([]);
  const [recommendationInsights, setRecommendationInsights] = useState<RecommendationInsight | null>(null);

  const handleAnalysisSuccess = (
    imageBase64: string,
    aiInfo: AIProductInfo,
    deals: RetailerDeal[],
    insights: RecommendationInsight
  ) => {
    setScannedImage(imageBase64);
    setAiProductInfo(aiInfo);
    setRetailerDeals(deals);
    setRecommendationInsights(insights);
    setTab("results");
  };

  const selectHistoryItem = (
    imageBase64: string,
    aiInfo: AIProductInfo,
    deals: RetailerDeal[],
    insights: RecommendationInsight
  ) => {
    setScannedImage(imageBase64);
    setAiProductInfo(aiInfo);
    setRetailerDeals(deals);
    setRecommendationInsights(insights);
    setTab("results");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between font-sans">
      <Header currentTab={currentTab} setTab={setTab} />

      <main className="flex-grow">
        
        {/* LANDING TAB: Premium Startup Hero Intro */}
        {currentTab === "landing" && (
          <div className="space-y-16 pb-20">
            {/* Hero Section */}
            <section className="relative overflow-hidden px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8 text-center max-w-7xl mx-auto">
              
              {/* Tag Pill badge */}
              <div className="mx-auto flex max-w-fit items-center space-x-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-blue-600 animate-pulse" />
                <span className="font-mono text-[10px] font-bold tracking-wider text-slate-600 uppercase">
                  AI-Powered Product Visual Lens Engine v2.5
                </span>
              </div>

              {/* Main Headlines */}
              <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl leading-tight">
                Upload Any Product Image & Instantly Find The{" "}
                <span className="text-blue-600">
                  Cheapest Price
                </span>{" "}
                Online
              </h1>

              <p className="mx-auto mt-6 max-w-lg text-slate-500 text-sm sm:text-base leading-relaxed">
                Our advanced e-commerce radar uses Gemini 3.5 Flash Vision to identify brands, models, and categories. Compare prices and track alerts automatically.
              </p>

              {/* CTA Triggers */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  onClick={() => setTab("search")}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-lg bg-blue-600 hover:bg-blue-700 px-6 py-3 font-bold text-sm text-white shadow-sm hover:shadow transition-all cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  <span>Upload Product</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>

                <button
                  onClick={() => setTab("search")}
                  className="w-full sm:w-auto flex items-center justify-center space-x-2 rounded-lg border border-slate-200 bg-white px-6 py-3 font-bold text-sm text-slate-700 hover:bg-slate-50 transition-all cursor-pointer shadow-sm"
                >
                  <span>Try Interactive Demo</span>
                </button>
              </div>

              {/* Trusted Retailers tickers */}
              <div className="mt-16 border-t border-slate-200 pt-8">
                <p className="font-mono text-[9px] text-slate-400 uppercase tracking-widest font-bold mb-5">
                  Searching Live Inventories Across Global Markets
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 opacity-60 select-none">
                  {["Amazon", "Flipkart", "Myntra", "Ajio", "Nykaa", "Meesho"].map((rtl, index) => (
                    <span 
                      key={index} 
                      className="font-display text-sm font-extrabold text-slate-500 tracking-wider hover:text-blue-600 transition-colors cursor-default"
                    >
                      {rtl}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            {/* Feature Highlights Grid */}
            <section className="px-4 py-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-200">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mt-8">
                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3.5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="rounded-lg bg-blue-50 w-9 h-9 flex items-center justify-center text-blue-600">
                    <Camera className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="font-display font-bold text-slate-900 text-sm">Advanced Vision Scan</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Upload screenshots, capture photos on live video feeds, scan barcodes, or speak names using our multimodal lens.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3.5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="rounded-lg bg-teal-50 w-9 h-9 flex items-center justify-center text-teal-600">
                    <TrendingDown className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="font-display font-bold text-slate-900 text-sm">Comparison Engine</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Google Search Grounding parses live listings dynamically. Compare prices and tag deals as CHEAPEST, FASTEST, or BEST-RATED.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3.5 shadow-sm hover:shadow-md transition-shadow">
                  <div className="rounded-lg bg-rose-50 w-9 h-9 flex items-center justify-center text-rose-600">
                    <Heart className="h-4.5 w-4.5" />
                  </div>
                  <h3 className="font-display font-bold text-slate-900 text-sm">Alerts & Wishlist</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Save comparisons, configure custom target alerts, and receive notifications when prices drop below your specified threshold.
                  </p>
                </div>
              </div>
            </section>

            {/* Simulated Live User Testimonial */}
            <section className="px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto text-center">
              <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4 shadow-sm">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded">User Endorsement</span>
                <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed">
                  "PriceLens AI completely changed how I shop. I uploaded a picture of running shoes. It resolved Nike Air Max models, compared live Amazon vs Flipkart listings, saved me $35, and flagged a counterfeit warning risk!"
                </p>
                <div>
                  <h5 className="font-bold text-slate-900 text-xs">Marcus Vance</h5>
                  <span className="text-[9px] text-slate-400 font-mono">Senior Engineer, TechCorp</span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* SCAN / SEARCH INTERACTIVE TAB */}
        {currentTab === "search" && (
          <UploadSearch 
            onAnalysisSuccess={handleAnalysisSuccess} 
            setTab={setTab} 
          />
        )}

        {/* RESULTS SPLIT SCREEN TAB */}
        {currentTab === "results" && aiProductInfo && (
          <ComparisonResults
            imageBase64={scannedImage}
            aiInfo={aiProductInfo}
            deals={retailerDeals}
            insights={recommendationInsights || { status: "fair-price", message: "Evaluating pricing guidelines...", alternatives: [] }}
            onBack={() => setTab("search")}
          />
        )}

        {/* WISHLIST AND ALERTS MONITOR TAB */}
        {currentTab === "wishlist" && (
          <WishlistPage 
            setTab={setTab} 
            onSelectProductFromHistory={selectHistoryItem} 
          />
        )}

        {/* ADMIN ANALYTICS PANEL TAB */}
        {currentTab === "admin" && (
          <AdminPanel />
        )}
      </main>

      {/* Modern Humble system footer */}
      <footer className="border-t border-slate-200 bg-white py-5 text-center text-[10px] text-slate-400">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between px-4 gap-2">
          <span>© 2026 PriceLens AI Labs. Powered by Google Gemini 3.5 Flash Vision.</span>
          <div className="flex space-x-4">
            <span className="flex items-center text-[9px] text-slate-500">
              <ShieldCheck className="mr-1 h-3.5 w-3.5 text-blue-600" /> Secure Server-Side Proxies
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
