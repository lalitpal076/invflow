import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Boxes, IndianRupee, AlertTriangle, Layers, PlusCircle, ArrowRight, 
  TrendingUp, RefreshCw, ShoppingCart, CheckCircle2 
} from 'lucide-react';
import { api } from '../api';
import StatCard from '../components/StatCard';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalStock: 0,
    totalValue: 0,
    lowStockCount: 0
  });
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const loadDashboardData = async () => {
    if (!user) {
      setStats({
        totalProducts: 0,
        totalStock: 0,
        totalValue: 0,
        lowStockCount: 0
      });
      setLowStockProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // 1. Fetch stats
      const statsRes = await api.getStats().catch(() => null);
      console.log("what we found here in statsRes: ",statsRes);
      // 2. Fetch low stock products
      const lowStockRes = await api.getProducts({ lowStock: true }).catch(() => null);

      if (statsRes) {
        setStats(statsRes);
      } else if (lowStockRes && Array.isArray(lowStockRes)) {
        // Compute stats locally if stats endpoint isn't fully implemented yet
        const totalVal = lowStockRes.reduce((acc, curr) => acc + (curr.price * curr.stock), 0);
        setStats({
          totalProducts: lowStockRes.length,
          totalStock: lowStockRes.reduce((acc, curr) => acc + curr.stock, 0),
          totalValue: totalVal,
          lowStockCount: lowStockRes.filter(p => p.stock <= (p.minStock || 5)).length
        });
      }

      if (Array.isArray(lowStockRes)) {
        setLowStockProducts(lowStockRes.filter(p => p.stock < (p.minStock || 5)));
      }
    } catch (err) {
      setToast({
        type: 'error',
        title: 'Dashboard Sync Error',
        message: 'Could not connect to backend. Please ensure your Node.js HTTP server is running on port 5000.'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const handleQuickRestock = async (id) => {
    try {
      await api.adjustStock(id, 5);
      setToast({
        type: 'success',
        title: 'Restocked',
        message: 'Added +5 units to stock.'
      });
      loadDashboardData();
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Failed to adjust stock.'
      });
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Toast Notification */}
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Guest Mode Banner */}
      {!user && (
        <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-semibold text-sm">Browsing as Guest</p>
              <p className="text-xs text-slate-650 dark:text-slate-400 mt-0.5">
                You are previewing the InvFlow app design. Register a store or Log In to add, update, and manage your inventory database.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">

            <Link to="/login" className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold text-xs transition-all">
              Log In
            </Link>
            <Link to="/register" className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-350 dark:hover:bg-slate-700 text-slate-800 dark:text-white font-semibold text-xs border border-slate-300 dark:border-slate-700 transition-all">
              Sign Up
            </Link>
            <Link 
              to="/login"
              className="px-4 py-2 rounded-xl border border-dashed border-slate-400 text-slate-600 font-semibold text-xs hover:bg-slate-100 dark:hover:bg-slate-700 transition-all">
              Explore as Guest
            </Link>
          </div>
        </div>
      )}

      {/* Hero Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-brand-50/70 via-indigo-50/40 to-slate-100/80 dark:from-brand-900/40 dark:via-slate-800/60 dark:to-slate-900/60 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-2xl backdrop-blur-xl transition-colors">
        <div>
          <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400 font-semibold text-xs tracking-wider uppercase mb-1">
            <TrendingUp className="w-4 h-4" /> Live Inventory Intelligence
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Inventory Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-sm mt-1 max-w-xl">
            Real‑time catalog analytics and tracking tool.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-sm border border-slate-200 dark:border-slate-700 transition-all shadow-sm"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            to="/products/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-brand-500/25 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Products"
          value={stats.totalProducts || 0}
          subtitle="Unique catalog items"
          icon={Boxes}
          color="indigo"
        />
        <StatCard
          title="Total Stock Units"
          value={stats.totalStock || 0}
          subtitle="Available on shelf"
          icon={ShoppingCart}
          color="emerald"
        />
        <StatCard
          title="Inventory Valuation"
          value={`₹${(stats.totalValue || 0).toLocaleString('en-IN')}`}
          subtitle="Estimated total asset value"
          icon={IndianRupee}
          color="purple"
        />
        <StatCard
          title="Low Stock Alerts"
          value={stats.lowStockCount || 0}
          subtitle={stats.lowStockCount > 0 ? "Requires restock" : "All levels healthy"}
          icon={AlertTriangle}
          color={stats.lowStockCount > 0 ? "rose" : "emerald"}
        />
      </div>

      {/* Low Stock Attention Section */}
      <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm dark:shadow-xl transition-colors">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Critical Stock Watchlist</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Products that have reached or dropped below their minimum threshold</p>
            </div>
          </div>
          <Link
            to="/products?lowStock=true"
            className="flex items-center gap-1.5 text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 group"
          >
            View All in Catalog
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {lowStockProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800/60">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 dark:text-emerald-400 mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="text-slate-900 dark:text-white font-semibold text-sm">Inventory Levels are Optimal</p>
            <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">No products are currently under critical threshold.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 uppercase text-xs tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 rounded-l-xl">Product Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Current Stock</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3 text-right rounded-r-xl">Quick Restock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
                {lowStockProducts.slice(0, 5).map(prod => (
                  <tr key={prod._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-4 py-3.5 font-medium text-slate-900 dark:text-white">
                      <Link to={`/products/${prod._id}`} className="hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                        {prod.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                        {prod.category}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                        prod.stock === 0
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${prod.stock === 0 ? 'bg-rose-500' : 'bg-amber-500'}`}></span>
                        {prod.stock === 0 ? 'Out of Stock' : `${prod.stock} units left`}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-800 dark:text-slate-200">
                      ₹{prod.price}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        onClick={() => handleQuickRestock(prod._id)}
                        className="px-3 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-100 dark:bg-brand-600/20 dark:hover:bg-brand-600/30 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-500/30 text-xs font-medium transition-all"
                      >
                        +5 Units
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
