import React from 'react';

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'indigo' }) {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-500/10 dark:bg-indigo-500/10',
      border: 'border-indigo-200 dark:border-indigo-500/20',
      text: 'text-indigo-600 dark:text-indigo-400',
      glow: 'shadow-indigo-500/5'
    },
    emerald: {
      bg: 'bg-emerald-500/10 dark:bg-emerald-500/10',
      border: 'border-emerald-200 dark:border-emerald-500/20',
      text: 'text-emerald-600 dark:text-emerald-400',
      glow: 'shadow-emerald-500/5'
    },
    amber: {
      bg: 'bg-amber-500/10 dark:bg-amber-500/10',
      border: 'border-amber-200 dark:border-amber-500/20',
      text: 'text-amber-600 dark:text-amber-400',
      glow: 'shadow-amber-500/5'
    },
    rose: {
      bg: 'bg-rose-500/10 dark:bg-rose-500/10',
      border: 'border-rose-200 dark:border-rose-500/20',
      text: 'text-rose-600 dark:text-rose-400',
      glow: 'shadow-rose-500/5'
    },
    purple: {
      bg: 'bg-brand-500/10 dark:bg-brand-500/10',
      border: 'border-brand-200 dark:border-brand-500/20',
      text: 'text-brand-600 dark:text-brand-400',
      glow: 'shadow-brand-500/5'
    }
  };

  const currentTheme = colorMap[color] || colorMap.indigo;

  return (
    <div className={`p-5 rounded-2xl bg-white dark:bg-slate-800/60 border ${currentTheme.border} backdrop-blur-sm shadow-sm dark:shadow-xl ${currentTheme.glow} transition-all duration-300 hover:translate-y-[-2px] hover:border-slate-300 dark:hover:border-slate-600`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">{value}</h3>
          {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`w-12 h-12 rounded-xl ${currentTheme.bg} border ${currentTheme.border} flex items-center justify-center ${currentTheme.text}`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>
    </div>
  );
}
