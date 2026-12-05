import React from 'react';
import { Copy, Check, Network } from 'lucide-react';
import { SubnetDetails } from './types';

export interface SubnetDetailsCardProps {
  details: SubnetDetails;
}

export const SubnetDetailsCard: React.FC<SubnetDetailsCardProps> = ({ details }) => {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const rows = [
    { label: 'IP Address', value: details.ip, key: 'ip' },
    { label: 'Network Address', value: `${details.networkAddress}/${details.cidr}`, key: 'net' },
    { label: 'Subnet Mask', value: details.netmask, key: 'mask' },
    { label: 'Wildcard Mask', value: details.wildcardMask, key: 'wildcard' },
    { label: 'Broadcast Address', value: details.broadcastAddress, key: 'bcast' },
    {
      label: 'Usable Host Range',
      value: `${details.firstUsableIp} - ${details.lastUsableIp}`,
      key: 'range',
    },
    {
      label: 'Usable Hosts',
      value: `${details.usableHosts.toLocaleString()} (${details.totalHosts.toLocaleString()} total)`,
      key: 'hosts',
    },
    {
      label: 'IP Class & Scope',
      value: `Class ${details.ipClass} • ${details.ipType}`,
      key: 'scope',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Overview Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {rows.map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-container-low p-3.5 text-xs"
          >
            <div>
              <span className="block text-[11px] font-medium text-outline">{row.label}</span>
              <span className="mt-0.5 block font-mono text-sm font-semibold text-on-surface">
                {row.value}
              </span>
            </div>
            <button
              type="button"
              onClick={() => copyToClipboard(row.value, row.key)}
              title="Copy value"
              className="cursor-pointer rounded-lg p-1.5 text-outline hover:bg-surface-container hover:text-on-surface"
            >
              {copiedKey === row.key ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        ))}
      </div>

      {/* Binary Representation */}
      <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
          <Network className="h-4 w-4 text-primary" />
          <span>Binary Representation (32-bit Breakdown)</span>
        </div>

        <div className="space-y-2 font-mono text-xs">
          <div>
            <div className="mb-0.5 flex justify-between text-[11px] text-outline">
              <span>IP Address:</span>
              <span className="font-bold text-primary">/{details.cidr} Network</span>
            </div>
            <div className="overflow-x-auto rounded border border-outline-variant/60 bg-surface-container-lowest p-2 tracking-wider text-on-surface">
              {details.binaryIp}
            </div>
          </div>

          <div>
            <div className="mb-0.5 text-[11px] text-outline">Subnet Mask:</div>
            <div className="overflow-x-auto rounded border border-outline-variant/60 bg-surface-container-lowest p-2 font-semibold tracking-wider text-primary">
              {details.binaryNetmask}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
