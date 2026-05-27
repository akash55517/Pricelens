import React, { useState, useEffect } from "react";
import { useApp } from "./AppContext";
import { 
  ArrowLeft, 
  ExternalLink, 
  Heart, 
  Bell, 
  Star, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  Sparkles,
  ShieldAlert,
  DollarSign
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { AIProductInfo, RetailerDeal, RecommendationInsight } from "../types";

interface ComparisonResultsProps {
  imageBase64: string;
  aiInfo: AIProductInfo;
  deals: RetailerDeal[];
  insights: RecommendationInsight;
  onBack: () => void;
}

export const ComparisonResults: React.FC<ComparisonResultsProps> = ({
  imageBase64,
  aiInfo,
  deals,
  insights,
  onBack
}) => {
  const { addToWishlist, wishlist, createPriceAlert, alerts, saveSearchToHistory, formatPrice, convertPrice, currency } = useApp();

  const [savingWishlist, setSavingWishlist] = useState(false);
  const [wishlistSaved, setWishlistSaved] = useState(false);
  
  // Price alert configuration drawer
  const [showAlertDialog, setShowAlertDialog] = useState(false);
  const [targetPriceInput, setTargetPriceInput] = useState("");
  const [alertSaved, setAlertSaved] = useState(false);

  // Selected bargain or deal that commands the default wishlist action
  const primeDeal = deals.find(d => d.tag === "cheapest") || deals[0] || { price: 100, retailer: "E-Commerce" };

  // Calculate simulated historical price swings points for the analyzed product model
  const originalBase = aiInfo.estimatedOriginalPrice || primeDeal.price;
  const chartData = [
    { name: "05/10", Price: Math.round(originalBase * 1.08) },
    { name: "05/15", Price: Math.round(originalBase * 1.04) },
    { name: "05/20", Price: Math.round(originalBase * 1.01) },
    { name: "05/24", Price: Math.round(originalBase * 0.95) },
    { name: "Today", Price: Math.round(primeDeal.price) }
  ];

  // Save this search event into the persistent user profile matches
  useEffect(() => {
    let saved = false;
    if (aiInfo && deals && insights && !saved) {
      saveSearchToHistory(imageBase64, aiInfo, deals, insights)
        .catch(err => console.log("Silent search record skip", err));
      saved = true;
    }
  }, [aiInfo, deals, insights, imageBase64]);

  // Handle saving items to wishlist database
  const handleAddToWishlist = async () => {
    setSavingWishlist(true);
    try {
      await addToWishlist(aiInfo, primeDeal as RetailerDeal, imageBase64);
      setWishlistSaved(true);
      setTimeout(() => setWishlistSaved(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingWishlist(false);
    }
  };

  // Configure continuous price drop notices trackers
  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetPriceInput);
    if (isNaN(target) || target <= 0) return;

    // Convert target input from current currency back to base USD for persistent backend storage
    const targetUSD = target / currency.rate;

    try {
      await createPriceAlert(aiInfo, primeDeal as RetailerDeal, targetUSD, imageBase64);
      setAlertSaved(true);
      setShowAlertDialog(false);
      setTargetPriceInput("");
      setTimeout(() => setAlertSaved(false), 2500);
    } catch (err) {
      console.error(err);
    }
  };

  const isAlreadyInWishlist = wishlist.some(item => item.productName === aiInfo.productName);
  const isAlreadyAlerted = alerts.some(item => item.productName === aiInfo.productName);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 font-sans">
      
      {/* Return Navigation controller */}
      <div className="mb-6">
        <button
          onClick={onBack}
          className="flex items-center space-x-1.5 text-xs font-bold text-slate-500 hover:text-slate-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-blue-600" />
          <span>Scan another product</span>
        </button>
      </div>

      {/* Main Splitscreen Grid Block */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* ======================================================== */}
        {/* LEFT SIDE: Visual and AI attributes info */}
        {/* ======================================================== */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Main Scanned Graphic Thumbnail */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
            <div className="aspect-square w-full overflow-hidden rounded-xl bg-slate-50 flex items-center justify-center">
              <img
                src={imageBase64}
                alt="Product visuals analysis results"
                className="h-full w-full object-cover rounded-lg"
              />
            </div>
            
            {/* Dynamic visual tag indicator overlay */}
            <div className="absolute top-6 left-6 flex space-x-2">
              <span className="flex items-center space-x-1.5 rounded-full bg-white/95 backdrop-blur px-3 py-1 font-display text-[10px] font-extrabold text-blue-600 border border-blue-500/10 shadow-sm">
                <Sparkles className="h-3 w-3 text-blue-600 animate-pulse" />
                <span>AI Vision Scanned</span>
              </span>
            </div>
            
            {/* Direct quick action buttons save alerts */}
            <div className="absolute bottom-6 right-6 flex space-x-2">
              <button
                onClick={handleAddToWishlist}
                disabled={isAlreadyInWishlist}
                className={`flex h-9 px-3.5 items-center space-x-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  isAlreadyInWishlist
                    ? "bg-emerald-600 text-white"
                    : "bg-white/95 hover:bg-white text-slate-800 border border-slate-200 shadow-sm"
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isAlreadyInWishlist ? "fill-white text-white" : "text-rose-500"}`} />
                <span>{isAlreadyInWishlist ? "Saved" : "Save"}</span>
              </button>

              <button
                onClick={() => setShowAlertDialog(true)}
                disabled={isAlreadyAlerted}
                className={`flex h-9 px-3.5 items-center space-x-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  isAlreadyAlerted
                    ? "bg-slate-100 text-emerald-650 border border-emerald-350"
                    : "bg-white/95 hover:bg-white text-slate-800 border border-slate-200 shadow-sm"
                }`}
              >
                <Bell className="h-3.5 w-3.5 text-blue-600" />
                <span>{isAlreadyAlerted ? "Alert ON" : "Alert Me"}</span>
              </button>
            </div>
          </div>

          {/* AI Detected Product Info Details Box */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-slate-900">
            <div>
              <span className="font-mono text-[9px] text-blue-600 uppercase tracking-widest font-extrabold">
                {aiInfo.category}
              </span>
              <h2 className="font-display text-xl font-extrabold text-slate-950 mt-1">
                {aiInfo.productName}
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-2.5">
                <span className="rounded-md bg-slate-50 px-2 py-1 text-[11px] text-slate-600 font-bold border border-slate-100">
                   Brand: <span className="text-slate-900 font-bold">{aiInfo.brand}</span>
                </span>
                <span className="rounded-md bg-slate-50 px-2 py-1 text-[11px] text-slate-600 font-bold border border-slate-100 font-mono">
                   Model: <span className="text-slate-900 font-bold">{aiInfo.modelNumber}</span>
                </span>
                <span className="rounded-md bg-slate-50 px-2 py-1 text-[11px] text-slate-600 font-bold border border-slate-100">
                   Color: <span className="text-slate-900 font-bold">{aiInfo.color}</span>
                </span>
              </div>
            </div>

            <p className="text-slate-500 text-xs leading-relaxed border-t border-slate-100 pt-4">
              {aiInfo.description}
            </p>

            {/* AI Summarized customer reviews feedback panel */}
            <div className="rounded-xl bg-blue-50/50 border border-blue-100 p-4 space-y-2">
              <h4 className="text-[10px] font-bold text-blue-805 uppercase tracking-wider flex items-center">
                <Star className="mr-1.5 h-3 w-3 fill-blue-500 text-blue-500" /> Web Customer Review Consensus Summary
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "{aiInfo.reviewSummary}"
              </p>
            </div>

            {/* Authenticity verification detector box */}
            <div className={`rounded-xl p-4 border flex items-start space-x-3 ${
              aiInfo.fakeDetectionRisk === "High"
                ? "bg-rose-50 border-rose-200/50 text-rose-800"
                : aiInfo.fakeDetectionRisk === "Medium"
                ? "bg-amber-50 border-amber-200/50 text-amber-800"
                : "bg-emerald-55 border-emerald-250/50 text-emerald-800"
            }`}>
              <ShieldAlert className={`h-4.5 w-4.5 shrink-0 mt-0.5 ${
                aiInfo.fakeDetectionRisk === "High" ? "text-rose-600" : aiInfo.fakeDetectionRisk === "Medium" ? "text-amber-600" : "text-emerald-600"
              }`} />
              <div>
                <div className="flex items-center space-x-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider">Anticounterfeit Audit</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-mono font-extrabold border shadow-sm">
                    {aiInfo.fakeDetectionRisk} Risk
                  </span>
                </div>
                <p className="text-xs mt-1 text-slate-500 leading-relaxed">
                  {aiInfo.fakeDetectionTips}
                </p>
              </div>
            </div>

            {/* Estimated retail values */}
            <div className="flex justify-between items-center rounded-xl bg-slate-50 border border-slate-200/50 px-4 py-3 text-xs text-slate-500">
              <span>Estimated Original Value:</span>
              <span className="font-mono font-extrabold text-slate-900">{formatPrice(aiInfo.estimatedOriginalPrice)}</span>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* RIGHT SIDE: Shopping Deals and Live Comparison charts */}
        {/* ======================================================== */}
        <div className="lg:col-span-7 space-y-6">

          {/* AI Price recommendation insight banner */}
          <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-6 shadow-sm relative overflow-hidden text-slate-900">
            <div className="absolute right-0 top-0 h-24 w-24 translate-x-4 -translate-y-4 rounded-full bg-indigo-500/10 blur-xl"></div>
            
            <div className="flex items-start space-x-3.5">
              <div className="rounded-xl bg-blue-600 p-2 text-white shadow-sm shrink-0">
                <TrendingDown className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-950 uppercase tracking-wide">
                  AI Purchase Recommendation Advice
                </h3>
                <span className={`inline-block rounded px-2.5 py-0.5 text-[9px] font-mono uppercase font-bold mt-1.5 ${
                  insights.status === "good-deal"
                    ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                    : "bg-rose-100 text-rose-800 border border-rose-200"
                }`}>
                  {insights.status}
                </span>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed font-semibold">
                  {insights.message}
                </p>
              </div>
            </div>
          </div>

          {/* List of Comparing Marketplace Deals */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xs font-bold text-slate-400 uppercase tracking-wider">
                Live Marketplace Price Matrix ({deals.length})
              </h3>
              <span className="text-[10px] text-slate-450 font-bold uppercase">Dynamic Google Indexes</span>
            </div>

            <div className="space-y-3">
              {deals.map((deal) => (
                <div 
                  key={deal.id}
                  className={`group relative flex items-center justify-between rounded-xl border bg-white p-4 hover:shadow transition-all ${
                    deal.tag === "cheapest" 
                      ? "border-emerald-500 border-2 shadow-emerald-100 shadow-md" 
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    {/* Placeholder image representation matching retailer */}
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-50 border border-slate-100">
                      <img 
                        src={deal.imageUrl} 
                        alt={deal.title}
                        className="h-full w-full object-cover" 
                      />
                      <span className="absolute bottom-0.5 right-0.5 rounded bg-slate-950/80 px-1 py-0.2 text-[8px] font-extrabold text-slate-200">
                        {deal.retailer}
                      </span>
                    </div>

                    <div className="max-w-[200px] sm:max-w-xs md:max-w-sm">
                      <div className="flex items-center space-x-1.5 flex-wrap">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-extrabold text-blue-600 border border-slate-200 leading-none">
                          {deal.retailer}
                        </span>
                        
                        {/* Custom Dynamic Visual Tag Highlighters */}
                        {deal.tag === "cheapest" && (
                          <span className="rounded bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-[8px] font-bold border border-emerald-200 uppercase leading-none">
                            Cheapest Option
                          </span>
                        )}
                        {deal.tag === "highest-rated" && (
                          <span className="rounded bg-amber-100 text-amber-800 px-1.5 py-0.5 text-[8px] font-bold border border-amber-200 uppercase leading-none">
                            Best Rated
                          </span>
                        )}
                      </div>
                      
                      <h4 className="text-xs font-bold text-slate-900 mt-1.5 line-clamp-1 group-hover:text-blue-600 transition-colors">
                        {deal.title}
                      </h4>
                      
                      <div className="flex items-center space-x-2.5 mt-1 text-[10px] text-slate-400 font-semibold">
                        <span className="flex items-center text-amber-500">
                          <Star className="mr-0.5 h-2.5 w-2.5 fill-amber-500 text-amber-500" /> {deal.rating}
                        </span>
                        <span>{deal.reviewsCount} reviews</span>
                        <span className="font-mono text-slate-400">{deal.deliveryEstimate}</span>
                      </div>
                    </div>
                  </div>

                  {/* Pricing and direct buy triggers */}
                  <div className="text-right flex flex-col items-end space-y-1">
                    <span className="font-mono text-base font-extrabold text-slate-900 leading-none">
                      {formatPrice(deal.price)}
                    </span>
                    <span className="font-mono text-[9px] text-slate-400 line-through">
                      {formatPrice(deal.originalPrice)}
                    </span>
                    <span className="rounded bg-rose-50 text-rose-600 px-1 py-0.2 text-[8px] font-extrabold border border-rose-100">
                      {deal.discount}
                    </span>
                    
                    <a
                      href={deal.buyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`mt-1.5 flex items-center space-x-1 rounded-lg px-3 py-1.5 text-[10px] font-bold tracking-tight transition-all ${
                        deal.tag === "cheapest"
                          ? "bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-200 animate-pulse"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      <span>Buy Now</span>
                      <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Historical price tracker chart visualization */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h4 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Historical Pricing Analysis (3-Week Trend)
            </h4>
            <div className="h-52 w-full font-mono text-[9px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart 
                  data={chartData.map(item => ({
                    ...item,
                    Price: Math.round(item.Price * currency.rate)
                  }))} 
                  margin={{ left: -15, right: 10, top: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#64748b" />
                  <YAxis stroke="#64748b" unit={` ${currency.symbol.trim()}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                    itemStyle={{ color: "#2563eb", fontWeight: "bold" }}
                    labelStyle={{ color: "#64748b", fontWeight: "bold" }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Price" 
                    stroke="#2563eb" 
                    strokeWidth={2.5}
                    activeDot={{ r: 5 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Smart AI alternatives cross Recommendations */}
          {insights.alternatives && insights.alternatives.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
              <h4 className="font-display text-xs font-bold text-blue-600 uppercase tracking-wider flex items-center">
                <Sparkles className="mr-1.5 h-3.5 w-3.5 animate-pulse text-indigo-500" /> Similar Alternative Recommendations
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {insights.alternatives.map((alt, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 space-y-2 hover:border-blue-200 hover:bg-slate-50 transition-all">
                    <span className="rounded bg-white border border-slate-200 px-1.5 py-0.5 text-[8px] text-slate-500 font-mono font-bold">
                      {alt.retailer}
                    </span>
                    <h5 className="text-[11px] font-bold text-slate-800 line-clamp-1">{alt.name}</h5>
                    <div className="flex items-center justify-between border-t border-slate-200/50 pt-2 text-[11px]">
                      <span className="font-mono text-blue-600 font-bold">{formatPrice(alt.price)}</span>
                      <a 
                        href={alt.buyUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[9px] font-bold text-slate-400 hover:text-slate-900 flex items-center space-x-1"
                      >
                        <span>Inspect Alt</span> <ExternalLink className="h-2 w-2" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Setup Price Alert Target Price input modal */}
      {showAlertDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-sm">
          <div className="w-full max-w-xs rounded-xl border border-slate-200 bg-white p-6 shadow-xl text-slate-950">
            <h3 className="font-display text-sm font-bold text-slate-900 mb-1 flex items-center uppercase">
              <Bell className="mr-1.5 h-4 w-4 text-blue-600 animate-bounce" /> Target Alerts
            </h3>
            <p className="text-[11px] text-slate-500 mb-4 leading-normal">
              Notify me automatically when the price for "{aiInfo.productName}" drops below my target threshold:
            </p>
            <form onSubmit={handleCreateAlert}>
              <div className="relative mb-4">
                <span className="absolute left-2.5 top-2.5 text-xs font-bold font-mono text-slate-400">
                  {currency.symbol}
                </span>
                <input
                  type="number"
                  required
                  value={targetPriceInput}
                  onChange={(e) => setTargetPriceInput(e.target.value)}
                  placeholder={`Target (Current: ${formatPrice(primeDeal.price)})`}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-7 pr-3 font-mono text-xs text-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  max={Math.round(primeDeal.price * currency.rate)}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAlertDialog(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-[10px] font-bold text-slate-500 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-1.5 text-[10px] font-bold text-white hover:bg-blue-700 transition-colors"
                >
                  Enable Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Alert Notice tickers */}
      {(wishlistSaved || alertSaved) && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center space-x-1.5 rounded-lg bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-lg animate-pulse">
          <CheckCircle2 className="h-4 w-4" />
          <span>{wishlistSaved ? "Saved to Wishlist!" : "Price Drop Alert configured!"}</span>
        </div>
      )}
    </div>
  );
};
export default ComparisonResults;
