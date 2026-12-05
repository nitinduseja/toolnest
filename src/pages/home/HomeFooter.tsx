import React from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { GithubIcon } from '@/components/atoms/GithubIcon';
import { BrandLogo } from '@/components/atoms/BrandLogo';

interface HomeFooterProps {
  onOpenShortcuts: () => void;
}

export const HomeFooter: React.FC<HomeFooterProps> = ({ onOpenShortcuts }) => {
  return (
    <footer className="relative z-10 flex flex-col items-center justify-between gap-6 border-t border-outline-variant/60 pt-16 pb-8 text-xs text-outline sm:flex-row">
      <div className="flex items-center gap-3">
        <BrandLogo className="h-6 w-6 shrink-0 rounded-md shadow-2xs" />
        <div>
          <span className="font-bold text-on-surface">TOOLNEST</span>
          <span className="ml-2 text-outline">— Open-Source Client-Side Workstation</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs">
        <Link to="/tools" className="transition-colors hover:text-on-surface">
          All Tools
        </Link>
        <Link to="/settings" className="transition-colors hover:text-on-surface">
          Settings
        </Link>
        <button
          type="button"
          onClick={onOpenShortcuts}
          className="cursor-pointer transition-colors hover:text-on-surface"
        >
          Shortcuts (?)
        </button>
        <a
          href="https://github.com/nitinduseja/toolnest"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-on-surface"
        >
          <GithubIcon className="h-3.5 w-3.5" />
          <span>GitHub</span>
        </a>
      </div>

      <div className="flex items-center gap-1.5 font-mono text-[11px]">
        <Shield className="h-3.5 w-3.5 text-emerald-500" />
        <span>MIT License • Zero Tracking</span>
      </div>
    </footer>
  );
};
