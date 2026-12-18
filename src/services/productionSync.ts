import {
  BookProject,
  CollabProject,
  PublishPackage,
  SalesTransaction,
  FreelanceBookAssignment,
  FreelancePayoutRecord,
  PortalUser,
  HkiRegistration,
} from '../types';
import { authFetch } from '../lib/firebase';

export interface PublicBootstrapPayload {
  bookProjects: BookProject[];
  collabProjects: CollabProject[];
  publishPackages: PublishPackage[];
  hkiRegistrations: HkiRegistration[];
  royaltyPercentage: number;
  printBaseCost: number;
}

export interface PortalSyncPayload extends PublicBootstrapPayload {
  user: {
    id: number;
    uid: string;
    email: string;
    name: string;
    role: PortalUser['role'];
    specialty?: string | null;
    bankInfo?: string | null;
    active: boolean;
  };
  transactions: SalesTransaction[];
  freelanceAssignments: FreelanceBookAssignment[];
  freelancePayouts: FreelancePayoutRecord[];
  portalUsers: PortalUser[];
}

export interface PradinaBackupSnapshot {
  app: 'Pradina Pustaka';
  version: string;
  exportedAt: string;
  data: {
    bookProjects: BookProject[];
    collabProjects: CollabProject[];
    publishPackages: PublishPackage[];
    transactions: SalesTransaction[];
    hkiRegistrations: HkiRegistration[];
    freelanceAssignments: FreelanceBookAssignment[];
    freelancePayouts: FreelancePayoutRecord[];
    portalUsers: PortalUser[];
    royaltyPercentage: number;
    printBaseCost: number;
  };
}

export async function fetchPublicBootstrap(): Promise<PublicBootstrapPayload | null> {
  try {
    const res = await fetch('/api/public/bootstrap', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) return null;
    return (await res.json()) as PublicBootstrapPayload;
  } catch {
    return null;
  }
}

export async function fetchAuthenticatedPortalSync(): Promise<PortalSyncPayload | null> {
  try {
    const res = await authFetch('/api/portal/sync', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as PortalSyncPayload;
  } catch {
    return null;
  }
}

export async function pushPublicEndpoint(path: string, body: Record<string, unknown>): Promise<void> {
  try {
    await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    // Allow fallback when running in offline static preview
  }
}

export async function pushPortalMutation(path: string, body: Record<string, unknown>): Promise<void> {
  try {
    await authFetch(path, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  } catch {
    // Ignore when user is not signed in via Google Auth
  }
}

export function downloadBackupSnapshot(snapshot: PradinaBackupSnapshot): void {
  const jsonText = JSON.stringify(snapshot, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `pradina-pustaka-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseBackupSnapshot(rawJson: string): PradinaBackupSnapshot | null {
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || parsed.app !== 'Pradina Pustaka' || !parsed.data) {
      return null;
    }
    const d = parsed.data;
    if (
      !Array.isArray(d.bookProjects) ||
      !Array.isArray(d.collabProjects) ||
      !Array.isArray(d.publishPackages) ||
      !Array.isArray(d.portalUsers)
    ) {
      return null;
    }
    return parsed as PradinaBackupSnapshot;
  } catch {
    return null;
  }
}
