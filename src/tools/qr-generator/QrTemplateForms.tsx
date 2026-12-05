import React from 'react';

export interface QrWifiState {
  ssid: string;
  setSsid: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  encryption: 'WPA' | 'WEP' | 'nopass';
  setEncryption: (val: 'WPA' | 'WEP' | 'nopass') => void;
  hidden: boolean;
  setHidden: (val: boolean) => void;
}

export interface QrVCardState {
  first: string;
  setFirst: (val: string) => void;
  last: string;
  setLast: (val: string) => void;
  org: string;
  setOrg: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
}

export interface QrEmailState {
  to: string;
  setTo: (val: string) => void;
  subject: string;
  setSubject: (val: string) => void;
  body: string;
  setBody: (val: string) => void;
}

interface QrTemplateFormsProps {
  template: 'text' | 'wifi' | 'vcard' | 'email';
  wifi: QrWifiState;
  vcard: QrVCardState;
  email: QrEmailState;
}

export const QrTemplateForms: React.FC<QrTemplateFormsProps> = ({
  template,
  wifi,
  vcard,
  email,
}) => {
  if (template === 'wifi') {
    return (
      <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
        <h3 className="text-xs font-semibold tracking-wider text-outline uppercase">
          Wi-Fi Network Credentials
        </h3>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <label className="font-medium text-on-surface">SSID / Network Name</label>
            <input
              type="text"
              value={wifi.ssid}
              onChange={(e) => wifi.setSsid(e.target.value)}
              placeholder="e.g. MyOffice_5G"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs font-medium text-on-surface focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-on-surface">Password</label>
            <input
              type="text"
              value={wifi.password}
              onChange={(e) => wifi.setPassword(e.target.value)}
              placeholder="Network password"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs font-medium text-on-surface focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-on-surface">Security</label>
            <select
              value={wifi.encryption}
              onChange={(e) => wifi.setEncryption(e.target.value as 'WPA' | 'WEP' | 'nopass')}
              className="h-9 w-full rounded-lg border border-outline-variant bg-surface px-3 text-xs text-on-surface focus:outline-none"
            >
              <option value="WPA">WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP (Legacy)</option>
              <option value="nopass">None (Open Network)</option>
            </select>
          </div>
          <div className="flex items-center pt-5">
            <label className="flex cursor-pointer items-center gap-2 text-on-surface select-none">
              <input
                type="checkbox"
                checked={wifi.hidden}
                onChange={(e) => wifi.setHidden(e.target.checked)}
                className="rounded border-outline-variant text-primary focus:ring-primary"
              />
              <span>Hidden SSID</span>
            </label>
          </div>
        </div>
      </div>
    );
  }

  if (template === 'vcard') {
    return (
      <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
        <h3 className="text-xs font-semibold tracking-wider text-outline uppercase">
          Contact Card Details
        </h3>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
          <div className="space-y-1">
            <label className="font-medium text-on-surface">First Name</label>
            <input
              type="text"
              value={vcard.first}
              onChange={(e) => vcard.setFirst(e.target.value)}
              placeholder="John"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-on-surface">Last Name</label>
            <input
              type="text"
              value={vcard.last}
              onChange={(e) => vcard.setLast(e.target.value)}
              placeholder="Doe"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-on-surface">Organization</label>
            <input
              type="text"
              value={vcard.org}
              onChange={(e) => vcard.setOrg(e.target.value)}
              placeholder="Company or Studio"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-on-surface">Phone</label>
            <input
              type="tel"
              value={vcard.phone}
              onChange={(e) => vcard.setPhone(e.target.value)}
              placeholder="+1 555-0199"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface focus:outline-none"
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="font-medium text-on-surface">Email</label>
            <input
              type="email"
              value={vcard.email}
              onChange={(e) => vcard.setEmail(e.target.value)}
              placeholder="john.doe@example.com"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface focus:outline-none"
            />
          </div>
        </div>
      </div>
    );
  }

  if (template === 'email') {
    return (
      <div className="space-y-3 rounded-xl border border-outline-variant bg-surface-container-low p-4">
        <h3 className="text-xs font-semibold tracking-wider text-outline uppercase">
          Mailto Draft
        </h3>
        <div className="space-y-3 text-xs">
          <div className="space-y-1">
            <label className="font-medium text-on-surface">Recipient Email</label>
            <input
              type="email"
              value={email.to}
              onChange={(e) => email.setTo(e.target.value)}
              placeholder="recipient@example.com"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-on-surface">Subject</label>
            <input
              type="text"
              value={email.subject}
              onChange={(e) => email.setSubject(e.target.value)}
              placeholder="Meeting Follow-up"
              className="w-full rounded-lg border border-outline-variant bg-surface px-3 py-2 text-xs text-on-surface focus:outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="font-medium text-on-surface">Body</label>
            <textarea
              value={email.body}
              onChange={(e) => email.setBody(e.target.value)}
              placeholder="Enter email message body..."
              className="h-20 w-full resize-y rounded-lg border border-outline-variant bg-surface p-2.5 font-mono text-xs text-on-surface focus:outline-none"
            />
          </div>
        </div>
      </div>
    );
  }

  return null;
};
