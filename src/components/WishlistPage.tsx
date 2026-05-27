import React from "react";
import { useApp } from "./AppContext";
import { 
  Heart, 
  Bell, 
  BellOff, 
  Trash2, 
  ExternalLink, 
  Clock, 
  Camera, 
  Sparkles,
  ShoppingBag,
  TrendingDown
} from "lucide-react";

interface WishlistPageProps {
  setTab: (tab: string) => void;
  onSelectProductFromHistory: (
    imageBase64: string,
    aiInfo: any,
    deals: any[],
    insights: any
  ) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ 
  setTab, 
  onSelectProductFromHistory 
}) => {
  const { 
    wishlist, 
    removeFromWishlist, 
    alerts, 
    togglePriceAlert, 
    deletePriceAlert, 
    history, 
    clearHistory, 
    user,
    loginWithGoogle,
    formatPrice
  } = useApp();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10 space-y-10 font-sans">
      
      {/* Alert Header if not Logged In */}
      {!user && (
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-start space-x-3.5 text-center md:text-left">
            <Sparkles className="h-5 w-5 text-indigo-600 shrink-0 mx-auto md:mx-0 mt-0.5 animate-pulse" />
            <div>
              <h3 className="font-display text-sm font-extrabold text-indigo-950">Unlock Cloud Sync History & Real-Time Target Alerts</h3>
              <p className="text-xs text-slate-650 mt-1 max-w-lg leading-relaxed">
                You are currently browsing lists locally. Connect your Google account to synchronize active alerts and wishlists across devices instantly!
              </p>
            </div>
          </div>
          <button
            onClick={loginWithGoogle}
            className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 font-bold text-xs truncate cursor-pointer transition-all shadow-sm shrink-0"
          >
            Connect Account
          </button>
        </div>
      )}

      {/* Main Grid: Wishlist vs Alerts */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        
        {/* Wishlist section */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-sm font-extrabold text-slate-900 flex items-center uppercase tracking-wider">
              <Heart className="mr-2 h-4 w-4 fill-pink-500 text-pink-500" /> Bookmarked Products ({wishlist.length})
            </h3>
            {wishlist.length > 0 && <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">Saved list</span>}
          </div>

          {wishlist.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/30 p-10 text-center flex flex-col items-center">
              <ShoppingBag className="h-8 w-8 text-slate-400 mb-3" />
              <p className="text-xs text-slate-500 font-medium">Your visual wishlist is empty.</p>
              <button
                onClick={() => setTab("search")}
                className="mt-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-bold cursor-pointer transition-all"
              >
                Scan items to save
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {wishlist.map((item) => (
                <div 
                  key={item.id}
                  className="group flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 hover:border-blue-400 hover:shadow-sm transition-all"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-50 border border-slate-100">
                      <img 
                        src={item.imageUrl} 
                        alt={item.productName} 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <span className="font-mono text-[9px] text-blue-600 font-extrabold uppercase leading-none">{item.brand}</span>
                      <h4 className="text-xs font-bold text-slate-900 transition-colors group-hover:text-blue-600 mt-1">
                        {item.productName}
                      </h4>
                      <div className="flex items-center space-x-2 mt-1 text-[10px] text-slate-400 font-bold">
                        <span>on {item.retailer}</span>
                        <span className="h-1 w-1 rounded-full bg-slate-200"></span>
                        <span className="font-mono text-slate-950 font-extrabold">{formatPrice(item.price)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2 text-slate-600 hover:text-slate-900 transition-colors"
                      title="Visit Store Link"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      onClick={() => removeFromWishlist(item.id)}
                      className="rounded-lg bg-slate-50 hover:bg-rose-50 border border-slate-200 p-2 text-rose-500 hover:text-rose-700 transition-colors"
                      title="Delete bookmark"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Price Drop alert tracker section */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-display text-sm font-extrabold text-slate-900 flex items-center uppercase tracking-wider">
              <Bell className="mr-2 h-4 w-4 text-blue-600" /> Active Price Drop Alerts ({alerts.length})
            </h3>
            {alerts.length > 0 && <span className="text-[9px] text-emerald-600 font-bold font-mono tracking-wider uppercase bg-emerald-100 border border-emerald-200 rounded px-1.5 py-0.5">ACTIVE SCANNING</span>}
          </div>

          {alerts.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50/30 p-10 text-center flex flex-col items-center">
              <TrendingDown className="h-8 w-8 text-slate-400 mb-3 animate-pulse" />
              <p className="text-xs text-slate-500 font-medium font-sans">No live target pricing drop alerts monitored.</p>
              <button
                onClick={() => setTab("search")}
                className="mt-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 text-xs font-bold cursor-pointer transition-all"
              >
                Scan & monitor bargains
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div 
                  key={alert.id}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-slate-50 border border-slate-100">
                        <img 
                          src={alert.imageUrl} 
                          alt={alert.productName} 
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <span className="font-mono text-[9px] text-slate-400 font-bold block leading-none">{alert.brand}</span>
                        <h4 className="text-xs font-bold text-slate-900 leading-tight mt-1 truncate max-w-[160px] sm:max-w-[220px]">
                          {alert.productName}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-bold">Store: {alert.retailer}</span>
                      </div>
                    </div>

                    {/* Toggle Alert Tracker state action */}
                    <div className="flex items-center space-x-1.5">
                      <button
                        onClick={() => togglePriceAlert(alert.id, !alert.active)}
                        className={`rounded-lg p-2 border transition-colors ${
                          alert.active
                            ? "bg-blue-105 bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                            : "bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-600"
                        }`}
                        title={alert.active ? "Pause alert" : "Resume alert"}
                      >
                        {alert.active ? <Bell className="h-3.5 w-3.5" /> : <BellOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        onClick={() => deletePriceAlert(alert.id)}
                        className="rounded-lg bg-slate-50 hover:bg-rose-50 border border-slate-200 p-2 text-rose-500 hover:text-rose-700 transition"
                        title="Delete Alert"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Target vs Actual metrics bar */}
                  <div className="grid grid-cols-3 gap-2 rounded-lg bg-slate-50 border border-slate-100 p-2 text-center text-[10px] font-mono font-bold">
                    <div className="border-r border-slate-200">
                      <span className="text-[8px] text-slate-450 block font-sans">START VALUE</span>
                      <span className="text-slate-800 font-extrabold">{formatPrice(alert.initialPrice)}</span>
                    </div>
                    <div className="border-r border-slate-200">
                      <span className="text-[8px] text-slate-450 block font-sans">YOUR TARGET</span>
                      <span className="text-blue-600 font-extrabold">{formatPrice(alert.targetPrice)}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-450 block font-sans">LAST KNOWN</span>
                      <span className={`font-extrabold ${alert.currentPrice <= alert.targetPrice ? "text-emerald-600" : "text-slate-800"}`}>
                        {formatPrice(alert.currentPrice)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Historical Search logs list section */}
      <div className="border-t border-slate-200 pt-8 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="h-4.5 w-4.5 text-blue-600" />
            <h3 className="font-display text-sm font-extrabold text-slate-900 uppercase tracking-wider">Search Match Log Index ({history.length})</h3>
          </div>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="text-xs font-bold text-rose-500 hover:text-rose-600 transition-colors cursor-pointer"
            >
              Flush History Index
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50/20 p-8 text-center text-xs text-slate-400">
            No previous vision scans indexed yet. Complete a live photo comparison first!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {history.map((record) => (
              <div 
                key={record.id}
                onClick={() => onSelectProductFromHistory(
                  record.imageUrl, 
                  record.aiProductInfo, 
                  record.deals, 
                  record.insights
                )}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 hover:border-blue-400 hover:shadow-sm transition-all cursor-pointer group"
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-50 border border-slate-100 group-hover:scale-102 transition-transform">
                    <img 
                      src={record.imageUrl} 
                      alt={record.productName} 
                      className="h-full w-full object-cover" 
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="font-mono text-[8px] text-blue-600 font-extrabold uppercase leading-none">{record.category}</span>
                    <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5 group-hover:text-blue-600 transition-colors max-w-[200px] sm:max-w-[280px]">
                      {record.productName}
                    </h4>
                    <span className="text-[9px] text-slate-400 font-mono block mt-0.5">{record.timestamp}</span>
                  </div>
                </div>
                <div className="rounded-full bg-slate-100 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="h-3.5 w-3.5 text-blue-600" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default WishlistPage;
