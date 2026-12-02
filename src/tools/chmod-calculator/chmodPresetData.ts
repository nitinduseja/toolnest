import { ChmodPreset } from './types';

export const COMMON_CHMOD_PRESETS: ChmodPreset[] = [
  {
    id: '644',
    name: 'Standard File (644)',
    octal: '644',
    symbolic: '-rw-r--r--',
    description: 'Owner can read & write; group and others can only read. Safe default for files.',
  },
  {
    id: '755',
    name: 'Standard Executable / Dir (755)',
    octal: '755',
    symbolic: '-rwxr-xr-x',
    description:
      'Owner has full access; others can read and execute/traverse. Safe default for directories.',
  },
  {
    id: '600',
    name: 'Private File / SSH Key (600)',
    octal: '600',
    symbolic: '-rw-------',
    description:
      'Owner read/write only. Required for SSH private keys (~/.ssh/id_rsa) and .env files.',
  },
  {
    id: '700',
    name: 'Private Directory (700)',
    octal: '700',
    symbolic: 'drwx------',
    description: 'Owner full access only. Ideal for private folders (~/.ssh, ~/.gnupg).',
  },
  {
    id: '400',
    name: 'Read-Only Sensitive File (400)',
    octal: '400',
    symbolic: '-r--------',
    description: 'Owner read-only. Prevents accidental modification of sensitive certificates.',
  },
  {
    id: '664',
    name: 'Group Shared File (664)',
    octal: '664',
    symbolic: '-rw-rw-r--',
    description: 'Owner and group can edit; public can read. Standard in multi-user team repos.',
  },
  {
    id: '775',
    name: 'Group Shared Directory (775)',
    octal: '775',
    symbolic: 'drwxrwxr-x',
    description: 'Owner and group can manage files; public can traverse and read.',
  },
  {
    id: '1777',
    name: 'Sticky Temporary Directory (1777)',
    octal: '1777',
    symbolic: 'drwxrwxrwt',
    description:
      'World-writable directory where only file owners can delete their files (e.g., /tmp).',
  },
  {
    id: '777',
    name: 'Full Public Access (777)',
    octal: '777',
    symbolic: '-rwxrwxrwx',
    description: 'Read, write, and execute for everyone. High security hazard!',
    isWarning: true,
  },
];
