import React, { useState, useMemo } from 'react';
import { Network, ListTree } from 'lucide-react';
import { calculateSubnetDetails, parseCidrInput } from './subnetLogic';
import { SubnetDetailsCard } from './SubnetDetailsCard';
import { VlsmPlanner } from './VlsmPlanner';

const COMMON_PRESETS = [
  { label: '192.168.1.0/24 (Home/LAN)', val: '192.168.1.0/24' },
  { label: '10.0.0.0/16 (Corporate)', val: '10.0.0.0/16' },
  { label: '172.16.0.0/12 (Private B)', val: '172.16.0.0/12' },
  { label: '10.254.1.0/30 (P2P WAN)', val: '10.254.1.0/30' },
];

export const SubnetCalculatorTool: React.FC = () => {
  const [ipInput, setIpInput] = useState<string>('192.168.1.1');
  const [cidr, setCidr] = useState<number>(24);
  const [activeTab, setActiveTab] = useState<'details' | 'vlsm'>('details');

  const parsed = useMemo(() => {
    return parseCidrInput(`${ipInput}/${cidr}`);
  }, [ipInput, cidr]);

  const handleCidrInputChange = (val: string) => {
    if (val.includes('/')) {
      const p = parseCidrInput(val);
      if (p) {
        setIpInput(p.ip);
        setCidr(p.cidr);
        return;
      }
    }
    setIpInput(val);
  };

  const handleApplyPreset = (presetVal: string) => {
    const p = parseCidrInput(presetVal);
    if (p) {
      setIpInput(p.ip);
      setCidr(p.cidr);
    }
  };

  const details = useMemo(() => {
    if (!parsed) return null;
    return calculateSubnetDetails(parsed.ip, parsed.cidr);
  }, [parsed]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-on-surface">Subnet & CIDR IP Calculator</h2>
            <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
              IPv4 & VLSM
            </span>
          </div>
          <p className="mt-0.5 text-xs text-outline">
            Calculate network bounds, wildcard masks, usable host ranges, and variable-length
            subnets.
          </p>
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          {COMMON_PRESETS.map((p) => (
            <button
              key={p.val}
              type="button"
              onClick={() => handleApplyPreset(p.val)}
              className="cursor-pointer rounded-lg border border-outline-variant bg-surface-container px-2.5 py-1 text-[11px] font-medium text-on-surface hover:bg-surface-container-high"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Controls */}
      <div className="space-y-4 rounded-2xl border border-outline-variant bg-surface-container-low p-4 sm:p-5">
        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-3">
          <div className="space-y-1.5 sm:col-span-2">
            <label className="block text-xs font-semibold text-on-surface">
              IP Address / CIDR Notation
            </label>
            <input
              type="text"
              placeholder="e.g. 192.168.1.1 or 10.0.0.0/24"
              value={ipInput}
              onChange={(e) => handleCidrInputChange(e.target.value)}
              className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2 font-mono text-sm text-on-surface"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-on-surface">Subnet Prefix:</span>
              <span className="font-mono font-bold text-primary">/{cidr}</span>
            </div>
            <select
              value={cidr}
              onChange={(e) => setCidr(Number(e.target.value))}
              className="w-full cursor-pointer rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-xs text-on-surface"
            >
              {Array.from({ length: 33 }, (_, i) => 32 - i).map((c) => (
                <option key={c} value={c}>
                  /{c} ({Math.pow(2, 32 - c).toLocaleString()} hosts)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* CIDR Slider */}
        <div className="pt-2">
          <input
            type="range"
            min="1"
            max="32"
            value={cidr}
            onChange={(e) => setCidr(Number(e.target.value))}
            className="w-full cursor-pointer accent-primary"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-outline">
            <span>/1 (Global WAN)</span>
            <span>/16 (Class B)</span>
            <span>/24 (Class C)</span>
            <span>/32 (Host)</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-outline-variant pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('details')}
          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'details'
              ? 'bg-primary text-on-primary'
              : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
          }`}
        >
          <Network className="h-3.5 w-3.5" />
          <span>Subnet Bounds & Binary</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('vlsm')}
          className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === 'vlsm'
              ? 'bg-primary text-on-primary'
              : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
          }`}
        >
          <ListTree className="h-3.5 w-3.5" />
          <span>VLSM Subnet Planner</span>
        </button>
      </div>

      {/* Content */}
      {details ? (
        activeTab === 'details' ? (
          <SubnetDetailsCard details={details} />
        ) : (
          <VlsmPlanner baseIp={details.networkAddress} baseCidr={details.cidr} />
        )
      ) : (
        <div className="rounded-xl border border-outline-variant bg-surface-container-low p-8 text-center text-xs text-outline">
          Please enter a valid IPv4 address (e.g. 192.168.1.1).
        </div>
      )}
    </div>
  );
};

export default SubnetCalculatorTool;
