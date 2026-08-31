import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;

  const typeConfig = {
    success: {
      border: 'border-emerald-500/40',
      icon: CheckCircle2,
      iconColor: 'text-emerald-500 dark:text-emerald-400',
      title: 'Success'
    },
    error: {
      border: 'border-rose-500/40',
      icon: AlertCircle,
      iconColor: 'text-rose-500 dark:text-rose-400',
      title: 'Error'
    },
    info: {
      border: 'border-indigo-500/40',
      icon: Info,
      iconColor: 'text-indigo-500 dark:text-indigo-400',
      title: 'Info'
    }
  };

  const config = typeConfig[toast.type] || typeConfig.info;
  const Icon = config.icon;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce-short">
      <div className={`flex items-start gap-3 p-4 rounded-2xl bg-white/95 dark:bg-slate-900 border ${config.border} shadow-2xl shadow-slate-400/20 dark:shadow-black/50 text-slate-900 dark:text-slate-100 max-w-md backdrop-blur-md transition-colors`}>
        <Icon className={`w-5 h-5 ${config.iconColor} shrink-0 mt-0.5`} />
        <div className="flex-1 text-sm">
          <p className="font-semibold text-slate-900 dark:text-white">{toast.title || config.title}</p>
          <p className="text-slate-600 dark:text-slate-300 mt-0.5 text-xs sm:text-sm">{toast.message}</p>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
