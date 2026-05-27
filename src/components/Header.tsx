import React from "react";
import { useApp } from "./AppContext";
import { Camera, Heart, LayoutDashboard, LogIn, LogOut, ShieldCheck, Sparkles, Coins } from "lucide-react";

interface HeaderProps {
  currentTab: string;
  setTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, setTab }) => {
  const { user, loginWithGoogle, logout, isAdmin, currency, changeCurrency, supportedCurrencies } = useApp();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4.5 sm:px-6">
        
        {/* Brand Logo and Name */}
        <div 
          onClick={() => setTab("landing")} 
          className="group flex cursor-pointer items-center space-x-2.5"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 font-bold text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Camera className="h-4.5 w-4.5" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-900">
              PriceLens <span className="text-blue-600">AI</span>
            </span>
            <div className="flex items-center space-x-1">
              <span className="font-mono text-[9px] text-blue-600 uppercase tracking-wider font-semibold">Vision Radar</span>
              <span className="h-1 w-1 rounded-full bg-slate-300"></span>
              <span className="font-mono text-[9px] text-slate-500 uppercase tracking-wider">v2.5</span>
            </div>
          </div>
        </div>

        {/* Global Nav Paths */}
        <nav className="hidden items-center space-x-1 md:flex">
          <button
            onClick={() => setTab("search")}
            className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-1.5 font-semibold text-xs transition-all duration-150 ${
              currentTab === "search" || currentTab === "results"
                ? "bg-slate-100 text-blue-600"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Camera className="h-3.5 w-3.5 text-blue-500" />
            <span>Scan Lens</span>
          </button>

          <button
            onClick={() => setTab("wishlist")}
            className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-1.5 font-semibold text-xs transition-all duration-150 ${
              currentTab === "wishlist"
                ? "bg-slate-100 text-blue-600"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Heart className="h-3.5 w-3.5 text-emerald-500" />
            <span>My Wishlist & Alerts</span>
          </button>

          <button
            onClick={() => setTab("admin")}
            className={`flex items-center space-x-1.5 rounded-lg px-3.5 py-1.5 font-semibold text-xs transition-all duration-150 ${
              currentTab === "admin"
                ? "bg-slate-100 text-blue-600"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5 text-indigo-500" />
            <span>Admin Console</span>
          </button>
        </nav>

        {/* User Profile Bar */}
        <div className="flex items-center space-x-3">
          {/* Global Currency Switcher */}
          <div className="flex items-center space-x-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 relative">
            <Coins className="h-3.5 w-3.5 text-blue-600 shrink-0" />
            <select
              value={currency.code}
              onChange={(e) => changeCurrency(e.target.value)}
              className="bg-transparent text-[11px] font-extrabold text-slate-700 focus:outline-none cursor-pointer select-none border-none p-0 pr-4 leading-none"
              style={{
                WebkitAppearance: "none",
                MozAppearance: "none",
                appearance: "none",
                backgroundImage: "url('data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2050%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%23475569%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')",
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right center",
                backgroundSize: "8px"
              }}
            >
              {supportedCurrencies.map((cur) => (
                <option key={cur.code} value={cur.code} className="text-slate-900 font-bold bg-white">
                  {cur.code} ({cur.symbol.trim()})
                </option>
              ))}
            </select>
          </div>

          {user ? (
            <div className="flex items-center space-x-2 sm:space-x-3">
              <div className="hidden flex-col items-end sm:flex">
                <span className="text-xs font-bold text-slate-800">{user.displayName}</span>
                <div className="flex items-center space-x-1">
                  {isAdmin && (
                    <span className="flex items-center text-[9px] font-bold text-indigo-600 bg-indigo-50 px-1 rounded">
                      <ShieldCheck className="mr-0.5 h-2.5 w-2.5" /> Admin
                    </span>
                  )}
                  <span className="text-[10px] text-slate-500 truncate max-w-[120px]">{user.email}</span>
                </div>
              </div>
              <img
                src={user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80"}
                alt={user.displayName}
                className="h-8 w-8 rounded-full border border-slate-200 object-cover shadow-sm"
              />
              <button
                onClick={logout}
                title="Log Out"
                className="rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 p-2 text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={loginWithGoogle}
              className="flex items-center space-x-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white shadow-sm hover:shadow active:scale-95 transition-all cursor-pointer"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Sign In / Demo</span>
            </button>
          )}
        </div>
      </div>
      
      {/* Mobile Sticky Tab Sub-Header */}
      <div className="flex justify-around border-t border-slate-100 bg-white px-2 py-2 md:hidden">
        <button
          onClick={() => setTab("search")}
          className={`flex flex-col items-center space-y-0.5 px-3 py-1 rounded-md text-[10px] font-bold transition-colors ${
            currentTab === "search" || currentTab === "results" ? "text-blue-600 bg-slate-50" : "text-slate-500"
          }`}
        >
          <Camera className="h-4 w-4" />
          <span>Scan Lens</span>
        </button>
        
        <button
          onClick={() => setTab("wishlist")}
          className={`flex flex-col items-center space-y-0.5 px-3 py-1 rounded-md text-[10px] font-bold transition-colors ${
            currentTab === "wishlist" ? "text-blue-600 bg-slate-50" : "text-slate-500"
          }`}
        >
          <Heart className="h-4 w-4" />
          <span>Wishlist</span>
        </button>

        <button
          onClick={() => setTab("admin")}
          className={`flex flex-col items-center space-y-0.5 px-3 py-1 rounded-md text-[10px] font-bold transition-colors ${
            currentTab === "admin" ? "text-blue-600 bg-slate-50" : "text-slate-500"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Admin</span>
        </button>
      </div>
    </header>
  );
};
export default Header;
