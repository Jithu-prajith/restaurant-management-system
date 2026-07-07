import React from 'react';

export default function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center space-y-3 py-10">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-500"></div>
      <p className="text-sm font-medium text-slate-500 animate-pulse">Loading amazing flavors...</p>
    </div>
  );
}
