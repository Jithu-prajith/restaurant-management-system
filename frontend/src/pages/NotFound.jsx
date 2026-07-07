import React from 'react';
import { Link } from 'react-router-dom';
import { UtensilsCrossed } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center py-20 px-4 text-center bg-slate-50">
      <div className="bg-brand-100 p-4 rounded-full text-brand-700 mb-6 animate-pulse">
        <UtensilsCrossed className="h-12 w-12" />
      </div>
      <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">404 - Page Not Found</h1>
      <p className="text-slate-500 mt-2 text-sm max-w-xs">
        Sorry, the page you are looking for does not exist or has been relocated.
      </p>
      <Link
        to="/"
        className="mt-6 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-6 rounded-xl text-xs transition-colors"
      >
        Go Back Home
      </Link>
    </div>
  );
}
