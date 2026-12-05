import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, Home, Search } from 'lucide-react';

interface NotFoundPageProps {
  onOpenSearch?: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onOpenSearch }) => {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center space-y-4 px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-outline-variant bg-surface-container-high text-primary shadow-sm">
        <FileQuestion className="h-8 w-8" />
      </div>

      <div className="space-y-1">
        <h1 className="text-3xl font-extrabold text-on-surface">404</h1>
        <h2 className="text-base font-semibold text-on-surface">Page Not Found</h2>
        <p className="max-w-sm text-xs text-on-surface-variant">
          The requested path does not exist in Toolnest or may have moved.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-4 py-2 text-xs font-semibold text-on-primary-container transition-opacity hover:opacity-95"
        >
          <Home className="h-4 w-4" />
          <span>Return Home</span>
        </Link>

        {onOpenSearch ? (
          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Search className="h-4 w-4" />
            <span>Search Tools</span>
          </button>
        ) : (
          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 rounded-lg border border-outline-variant bg-surface-container px-4 py-2 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container-high"
          >
            <Search className="h-4 w-4" />
            <span>Browse Tools</span>
          </Link>
        )}
      </div>
    </div>
  );
};
