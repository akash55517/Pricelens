import React, { useState, useEffect } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from "recharts";
import { 
  Users, 
  Search, 
  Bell, 
  Activity, 
  RefreshCw, 
  ShieldAlert, 
  TrendingUp, 
  Cpu 
} from "lucide-react";
import { AdminStats } from "../types";

export const AdminPanel: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Simulated active user management profiles
  const [mockUsers, setMockUsers] = useState([
    { uid: "uid-01", name: "Sarah Connor", email: "sarah.c@gmail.com", searches: 14, date: "May 25, 2026", status: "Active" },
    { uid: "uid-02", name: "David Miller", email: "david.m12@gmail.com", searches: 8, date: "May 26, 2026", status: "Active" },
    { uid: "uid-03", name: "Jessica Smith", email: "jess.s90@yahoo.com", searches: 5, date: "May 27, 2026", status: "Active" },
    { uid: "uid-04", name: "Alex Mercer", email: "alex.mer@protonmail.com", searches: 3, date: "May 27, 2026", status: "Suspended" }
  ]);

  const loadStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.warn("Failed fetching admin metrics endpoints, serving mock stats", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const triggerRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  const deleteMockUser = (uid: string) => {
    setMockUsers(mockUsers.filter(usr => usr.uid !== uid));
  };

  const toggleMockUserStatus = (uid: string) => {
    setMockUsers(mockUsers.map(usr => {
      if (usr.uid === uid) {
        const nextStatus = usr.status === "Active" ? "Suspended" : "Active";
        return { ...usr, status: nextStatus };
      }
      return usr;
    }));
  };

  // Safe Fallback defaults
  const activeStats: AdminStats = stats || {
    totalUsers: 147,
    totalSearches: 42,
    totalPriceAlerts: 18,
    apiUsageLimit: 500,
    apiUsageCount: 22,
    trendingProducts: [
      { productName: "Nike Air Max 270", count: 18, imageUrl: "shoe" },
      { productName: "iPhone 15 Pro Max", count: 14, imageUrl: "phone" },
      { productName: "Sony WH-1000XM5", count: 10, imageUrl: "headphones" }
    ],
    categoryDistribution: [
      { category: "Shoes", count: 18 },
      { category: "Electronics", count: 14 },
      { category: "Fashion", count: 8 },
      { category: "Watches", count: 4 },
      { category: "Appliances", count: 1 }
    ]
  };

  const barColors = ["#3b82f6", "#6366f1", "#06b6d4", "#f59e0b", "#10b981"];

  if (loading) {
    return (
      <div className="flex h-96 flex-col items-center justify-center space-y-4 font-sans text-slate-900">
        <Activity className="h-8 w-8 animate-spin text-blue-600" />
        <span className="font-mono text-xs text-slate-400 font-bold">Querying platform real-time analytics...</span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10 space-y-8 font-sans">
      
      {/* Platform management Header info */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 text-slate-900">
        <div>
          <h2 className="font-display text-xl font-extrabold text-slate-950 flex items-center">
            <Cpu className="mr-2 h-5 w-5 text-blue-600 animate-pulse" /> PriceLens AI Administrative Console
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl leading-relaxed">
            Diagnose platform latency, review scanned categories distribution charts, and supervise OAuth membership states and token usage buckets.
          </p>
        </div>
        
        <button
          onClick={triggerRefresh}
          className="flex items-center space-x-1.5 rounded-lg bg-slate-100 hover:bg-slate-205 border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-blue-600 ${refreshing ? "animate-spin" : ""}`} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {/* Analytics Card Blocks grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1 shadow-sm text-slate-900">
          <div className="flex items-center justify-between text-slate-400 mb-1.5 font-extrabold">
            <span className="text-[9px] uppercase tracking-wider">Registered Shoppers</span>
            <Users className="h-4.5 w-4.5 text-blue-600" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-950 leading-none">{activeStats.totalUsers}</p>
          <span className="text-[9px] text-emerald-600 font-mono font-bold block pt-1">+12% vs last week</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1 shadow-sm text-slate-900">
          <div className="flex items-center justify-between text-slate-400 mb-1.5 font-extrabold">
            <span className="text-[9px] uppercase tracking-wider">Visual Scans Logged</span>
            <Search className="h-4.5 w-4.5 text-indigo-600" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-950 leading-none">{activeStats.totalSearches}</p>
          <span className="text-[9px] text-indigo-500 font-mono font-bold block pt-1">Active AI queries logs</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1 shadow-sm text-slate-900">
          <div className="flex items-center justify-between text-slate-400 mb-1.5 font-extrabold">
            <span className="text-[9px] uppercase tracking-wider font-extrabold">Price Alerts</span>
            <Bell className="h-4.5 w-4.5 text-pink-500" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-950 leading-none">{activeStats.totalPriceAlerts}</p>
          <span className="text-[9px] text-pink-500 font-mono font-bold block pt-1">Target trackers enabled</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-1 shadow-sm text-slate-900">
          <div className="flex items-center justify-between text-slate-400 mb-1.5 font-extrabold">
            <span className="text-[9px] uppercase tracking-wider font-extrabold">Gemini API Calls</span>
            <Cpu className="h-4.5 w-4.5 text-amber-500" />
          </div>
          <p className="font-display text-2xl font-extrabold text-slate-950 leading-none">
            {activeStats.apiUsageCount} <span className="text-xs text-slate-400 font-semibold">/ {activeStats.apiUsageLimit}</span>
          </p>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-blue-600 to-indigo-500"
              style={{ width: `${(activeStats.apiUsageCount / activeStats.apiUsageLimit) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Visual analytics plots grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        
        {/* Category distribution chart */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h3 className="font-display text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Visual Allotments Categories Distribution
          </h3>
          <div className="h-60 w-full font-mono text-[9px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activeStats.categoryDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="category" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "8px" }}
                  labelStyle={{ color: "#64748b", fontWeight: "bold" }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                  {activeStats.categoryDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={barColors[index % barColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trending Searches leaderboards */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-display text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center">
              <TrendingUp className="mr-1.5 h-4 w-4 text-blue-600" /> Hot Scan Trends Indices
            </h3>
            
            <div className="space-y-3 pt-1">
              {activeStats.trendingProducts.map((prod, index) => (
                <div key={index} className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-center space-x-2.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-100 font-mono text-[10px] font-extrabold text-slate-500">
                      #{index + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-800 truncate max-w-[180px] sm:max-w-[200px]">{prod.productName}</span>
                  </div>
                  <div className="text-right">
                    <span className="rounded bg-blue-50 border border-blue-100 px-2.5 py-0.5 text-[9px] text-blue-600 font-mono font-bold uppercase">
                      {prod.count} Scans
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-100 p-4 mt-4 flex items-start space-x-2 text-[10.5px] text-slate-500 leading-normal">
            <ShieldAlert className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
            <p>API requests are authenticated with secure server keys. Platform logs are sanitized and cached to maximize load integrity.</p>
          </div>
        </div>
      </div>

      {/* User Management List simulator */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <h3 className="font-display text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Recent Platform Activity Logs
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-500 border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-4">User Name</th>
                <th className="py-2.5 px-4">Email Address</th>
                <th className="py-2.5 px-4">Signup Date</th>
                <th className="py-2.5 px-4">Scans Logged</th>
                <th className="py-2.5 px-4">Account Status</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {mockUsers.map((usr) => (
                <tr key={usr.uid} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{usr.name}</td>
                  <td className="py-3 px-4 font-mono text-[11px] font-medium text-slate-500">{usr.email}</td>
                  <td className="py-3 px-4 font-medium">{usr.date}</td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-700">{usr.searches}</td>
                  <td className="py-3 px-4">
                    <span className={`rounded px-1.5 py-0.5 text-[8px] uppercase font-bold leading-none ${
                      usr.status === "Active" 
                        ? "bg-emerald-100 text-emerald-800 border border-emerald-200" 
                        : "bg-rose-100 text-rose-800 border border-rose-200"
                    }`}>
                      {usr.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right flex justify-end space-x-1.5">
                    <button 
                      onClick={() => toggleMockUserStatus(usr.uid)}
                      className="rounded bg-slate-100 hover:bg-slate-200 border border-slate-200 px-2 py-1 font-bold text-slate-700 hover:text-slate-900 transition-colors text-[10px]"
                    >
                      {usr.status === "Active" ? "Suspend" : "Activate"}
                    </button>
                    <button 
                      onClick={() => deleteMockUser(usr.uid)}
                      className="rounded bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2 py-1 font-bold text-rose-600 hover:text-rose-700 transition-[#f43f5e] text-[10px]"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
export default AdminPanel;
