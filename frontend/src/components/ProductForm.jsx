import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, IndianRupee, Layers, FileText, ArrowLeft, Save, AlertTriangle } from 'lucide-react';
import { api } from '../api';

const DEFAULT_CATEGORIES = ['Electronics', 'Clothing', 'Groceries', 'Books', 'Home & Kitchen', 'Others'];

export default function ProductForm({ initialData = null, isEdit = false, onSubmitSuccess }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [useCustomCategory, setUseCustomCategory] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Electronics',
    customCategory: '',
    price: '',
    stock: '',
    minStock: '5',
    description: ''
  });

  useEffect(() => {
    // Fetch available categories from server
    api.getCategories()
      .then(cats => {
        if (Array.isArray(cats) && cats.length > 0) {
          const merged = Array.from(new Set([...cats, ...DEFAULT_CATEGORIES]));
          setCategories(merged);
        }
      })
      .catch(() => {
        // Fallback silently to default categories
      });

    if (initialData) {
      setFormData({
        name: initialData.name || '',
        category: initialData.category || 'Electronics',
        customCategory: '',
        price: initialData.price !== undefined ? String(initialData.price) : '',
        stock: initialData.stock !== undefined ? String(initialData.stock) : '',
        minStock: initialData.minStock !== undefined ? String(initialData.minStock) : '5',
        description: initialData.description || '',
        createdAt:initialData.createdAt
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const finalCategory = useCustomCategory
      ? formData.customCategory.trim()
      : formData.category;

    if (!formData.name.trim()) {
      setError('Product Name is required.');
      return;
    }

    if (!finalCategory) {
      setError('Category is required.');
      return;
    }

    const priceNum = parseFloat(formData.price);
    const stockNum = parseInt(formData.stock, 10);
    const minStockNum = parseInt(formData.minStock, 10);

    if (isNaN(priceNum) || priceNum < 0) {
      setError('Please provide a valid price (>= 0).');
      return;
    }

    if (isNaN(stockNum) || stockNum < 0) {
      setError('Please provide a valid stock count (>= 0).');
      return;
    }

    const payload = {
      name: formData.name.trim(),
      category: finalCategory,
      price: priceNum,
      stock: stockNum,
      minStock: isNaN(minStockNum) ? 5 : minStockNum,
      description: formData.description.trim()
    };

    setLoading(true);
    try {
      if (isEdit && initialData?._id) {
        console.log("initialData_id: ",initialData._id);
        await api.updateProduct(initialData._id, payload);
      } else {
        await api.createProduct(payload);
      }

      if (onSubmitSuccess) {
        onSubmitSuccess();
      } else {
        navigate('/products');
      }
    } catch (err) {
      setError(err.message || 'Failed to save product. Check if backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Product Name */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Product Name <span className="text-rose-500 dark:text-rose-400">*</span>
          </label>
          <div className="relative">
            <Package className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Wireless Ergonomic Mouse"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition-all"
              required
            />
          </div>
        </div>

        {/* Category */}
        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              Category <span className="text-rose-500 dark:text-rose-400">*</span>
            </label>
            <button
              type="button"
              onClick={() => setUseCustomCategory(!useCustomCategory)}
              className="text-xs text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 underline"
            >
              {useCustomCategory ? 'Pick from existing' : '+ Add new category'}
            </button>
          </div>

          {useCustomCategory ? (
            <input
              type="text"
              name="customCategory"
              value={formData.customCategory}
              onChange={handleChange}
              placeholder="Enter new category name"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition-all"
              required
            />
          ) : (
            <div className="relative">
              <Layers className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 dark:text-white outline-none transition-all appearance-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat} className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Price (₹) <span className="text-rose-500 dark:text-rose-400">*</span>
          </label>
          <div className="relative">
            <IndianRupee className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
            <input
              type="number"
              step="0.01"
              min="0"
              name="price"
              value={formData.price}
              onChange={handleChange}
              placeholder="0.00"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition-all"
              required
            />
          </div>
        </div>

        {/* Initial Stock */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Current Stock Qty <span className="text-rose-500 dark:text-rose-400">*</span>
          </label>
          <input
            type="number"
            min="0"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            placeholder="0"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition-all"
            required
          />
        </div>

        {/* Min Stock Alert Threshold */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Low Stock Threshold
          </label>
          <input
            type="number"
            min="1"
            name="minStock"
            value={formData.minStock}
            onChange={handleChange}
            placeholder="5"
            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition-all"
          />
          <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">Alerts when stock drops below this number</p>
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Description
          </label>
          <div className="relative">
            <FileText className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
            <textarea
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief specifications, brand details or notes..."
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition-all resize-none"
            />
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-sm transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-brand-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}
