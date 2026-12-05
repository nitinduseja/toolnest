import React, { useState } from 'react';
import { KeyRound, ShieldCheck, CheckCircle2, Gauge } from 'lucide-react';
import { BcryptHasher } from './BcryptHasher';
import { BcryptVerifier } from './BcryptVerifier';
import { BcryptBenchmark } from './BcryptBenchmark';

type TabType = 'hasher' | 'verifier' | 'benchmark';

export const BcryptGeneratorTool: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('hasher');

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {/* Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-outline-variant/60 bg-surface-container-low p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-on-surface">Bcrypt & Password Hash Studio</h2>
            <p className="mt-0.5 text-xs text-outline">
              Generate salted bcrypt password hashes, verify credentials, and benchmark cost
              factors.
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex gap-1 rounded-xl border border-outline-variant/60 bg-surface-container p-1">
          <button
            type="button"
            onClick={() => setActiveTab('hasher')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'hasher'
                ? 'bg-primary text-white shadow-xs'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Generate</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('verifier')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'verifier'
                ? 'bg-primary text-white shadow-xs'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Verify</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('benchmark')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
              activeTab === 'benchmark'
                ? 'bg-primary text-white shadow-xs'
                : 'text-outline hover:text-on-surface'
            }`}
          >
            <Gauge className="h-3.5 w-3.5" />
            <span>Benchmark</span>
          </button>
        </div>
      </div>

      {/* Main Tab View */}
      {activeTab === 'hasher' && <BcryptHasher />}
      {activeTab === 'verifier' && <BcryptVerifier />}
      {activeTab === 'benchmark' && <BcryptBenchmark />}
    </div>
  );
};

export default BcryptGeneratorTool;
