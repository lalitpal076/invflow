import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Edit3, Trash2, Package, Layers, IndianRupee, 
  Calendar, ShieldAlert, CheckCircle2, AlertTriangle, Plus, Minus, RefreshCw 
} from 'lucide-react';
import { api } from '../api';
import Toast from '../components/Toast';
import { useAuth } from '../context/AuthContext';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);
  const [adjusting, setAdjusting] = useState(false);

  const fetchProduct = async () => {
    if (!user) {
      setProduct({
        id: "guest-mock-id",
        name: "Wireless RGB Keyboard (Guest Preview)",
        category: "Electronics",
        price: 1899.00,
        stock: 8,
        minStock: 5,
        description: "This is a sample product detail to showcase the clean, premium UI of InvFlow in Guest mode. Sign up or log in to manage your inventory products.",
        createdAt: new Date().toISOString()
      });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    try {
      const data = await api.getProductById(id);
      if (data) {
        setProduct(data);
      } else {
        setError('Product not found in catalog.');
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch product details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id, user]);

  const handleAdjustStock = async (delta) => {
    if (!user) {
      setToast({
        type: 'error',
        message: 'Guest Mode: Log In or Sign Up to adjust inventory stock.'
      });
      return;
    }

    setAdjusting(true);
    try {
      await api.adjustStock(id, delta);
      setProduct(prev => ({
        ...prev,
        stock: Math.max(0, prev.stock + delta)
      }));
      setToast({
        type: 'success',
        message: `Stock ${delta > 0 ? 'increased (+1)' : 'decreased (-1)'}.`
      });
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Failed to adjust stock.'
      });
    } finally {
      setAdjusting(false);
    }
  };

  const handleDelete = async () => {
    if (!user) {
      setToast({
        type: 'error',
        message: 'Guest Mode: Log In or Sign Up to delete products.'
      });
      return;
    }

    if (!window.confirm(`Are you sure you want to delete "${product.name}"?`)) return;
    try {
      await api.deleteProduct(id);
      navigate('/products');
    } catch (err) {
      setToast({
        type: 'error',
        message: err.message || 'Failed to delete product.'
      });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-slate-50 dark:bg-slate-900/40 rounded-3xl border border-slate-200 dark:border-slate-800">
        <RefreshCw className="w-8 h-8 text-brand-500 animate-spin mb-3" />
        <p className="text-slate-600 dark:text-slate-400 text-sm">Fetching product detail from Node.js server...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-8 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 text-center space-y-4 max-w-lg mx-auto shadow-sm">
        <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Product Not Found</h2>
        <p className="text-slate-600 dark:text-slate-400 text-sm">{error || 'The requested product ID does not exist.'}</p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
      </div>
    );
  }

  const minStock = product.minStock;
  const isOut = product.stock === 0;
  const isLow = product.stock > 0 && product.stock <= minStock;
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Back button & Action Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/products')}
          className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </button>

        <div className="flex items-center gap-3">
          <Link
            to={`/products/${id}/edit`}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium text-sm border border-slate-200 dark:border-slate-700 transition-all shadow-sm"
          >
            <Edit3 className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            Edit Product
          </Link>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-medium text-sm border border-rose-200 dark:border-rose-500/20 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Product Card */}
      <div className="bg-white dark:bg-slate-850/60 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm dark:shadow-2xl backdrop-blur-md space-y-8 transition-colors">
        {/* Title & Category Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20 text-xs font-semibold">
                {product.category}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">ID: {product._id?product._id.slice(-5):123}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {product.name}
            </h1>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Price per Unit</p>
            <p className="text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Inventory Status Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Stock Status</p>
            <div className="mt-2">
              <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold ${
                isOut
                  ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                  : isLow
                  ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              }`}>
                <span className={`w-2 h-2 rounded-full ${isOut ? 'bg-rose-500' : isLow ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                {isOut ? 'Out of Stock' : isLow ? 'Low Stock Warning' : 'Healthy Inventory'}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Quantity On Hand</p>
            <div className="flex items-center justify-between mt-2">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">{product.stock} units</span>
              <div className="flex items-center gap-1 bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                <button
                  onClick={() => handleAdjustStock(-1)}
                  disabled={product.stock <= 0 || adjusting}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30"
                  title="Decrease 1"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleAdjustStock(1)}
                  disabled={adjusting}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30"
                  title="Increase 1"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Min Threshold</p>
            <p className="text-2xl font-bold text-slate-700 dark:text-slate-300 mt-2">{minStock} units</p>
          </div>
        </div>

        {/* Description Section */}
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">Product Description</h3>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
            {product.description || 'No additional description provided for this item.'}
          </div>
        </div>

        {/* Metadata Footer */}
        {product.createdAt && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800/60 flex items-center gap-2 text-xs text-slate-500">
            <Calendar className="w-3.5 h-3.5" />
            <span>Added to catalog on: {new Date(product.createdAt).toLocaleString()}</span>
          </div>
        )}
      </div>
    </div>
  );
}
