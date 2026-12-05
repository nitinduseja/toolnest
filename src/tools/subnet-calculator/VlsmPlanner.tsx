import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { VlsmRequest, VlsmSubnet } from './types';
import { calculateVlsm } from './subnetLogic';

export interface VlsmPlannerProps {
  baseIp: string;
  baseCidr: number;
}

export const VlsmPlanner: React.FC<VlsmPlannerProps> = ({ baseIp, baseCidr }) => {
  const [requests, setRequests] = useState<VlsmRequest[]>([
    { id: '1', name: 'Engineering', neededHosts: 60 },
    { id: '2', name: 'Marketing', neededHosts: 25 },
    { id: '3', name: 'VoIP Devices', neededHosts: 12 },
    { id: '4', name: 'Point-to-Point WAN', neededHosts: 2 },
  ]);
  const [newName, setNewName] = useState<string>('');
  const [newHosts, setNewHosts] = useState<number>(10);

  const handleAdd = () => {
    if (!newName.trim() || newHosts <= 0) return;
    setRequests((prev) => [
      ...prev,
      { id: `req_${Date.now()}`, name: newName.trim(), neededHosts: newHosts },
    ]);
    setNewName('');
    setNewHosts(10);
  };

  const handleRemove = (id: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== id));
  };

  const allocations: VlsmSubnet[] = calculateVlsm(baseIp, baseCidr, requests);

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
        <span className="block text-xs font-semibold text-outline">
          ADD SUBNET PARTITION (VLSM)
        </span>
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            placeholder="Subnet Name (e.g. Sales)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs text-on-surface"
          />
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="65534"
              placeholder="Needed Hosts"
              value={newHosts}
              onChange={(e) => setNewHosts(Number(e.target.value))}
              className="w-28 rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-mono text-xs text-on-surface"
            />
            <button
              type="button"
              onClick={handleAdd}
              className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary transition-colors hover:bg-primary/90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>

      {allocations.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-outline-variant bg-surface-container-low">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead className="border-b border-outline-variant bg-surface-container text-[11px] text-outline">
                <tr>
                  <th className="p-3">Subnet</th>
                  <th className="p-3">Needed</th>
                  <th className="p-3">Allocated</th>
                  <th className="p-3">CIDR</th>
                  <th className="p-3">Network / Range</th>
                  <th className="p-3">Mask</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60">
                {allocations.map((sub) => (
                  <tr key={sub.id} className="hover:bg-surface-container/50">
                    <td className="p-3 font-sans font-semibold text-on-surface">{sub.name}</td>
                    <td className="p-3 text-outline">{sub.neededHosts}</td>
                    <td className="p-3 font-bold text-emerald-500">{sub.allocatedHosts}</td>
                    <td className="p-3 font-bold text-primary">/{sub.cidr}</td>
                    <td className="p-3">
                      <span className="font-semibold text-on-surface">{sub.networkAddress}</span>
                      <span className="block text-[10px] text-outline">
                        {sub.firstUsableIp} - {sub.lastUsableIp}
                      </span>
                    </td>
                    <td className="p-3 text-outline">{sub.netmask}</td>
                    <td className="p-3 text-right font-sans">
                      <button
                        type="button"
                        onClick={() => handleRemove(sub.id)}
                        className="cursor-pointer rounded p-1 text-outline hover:bg-surface-container hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
