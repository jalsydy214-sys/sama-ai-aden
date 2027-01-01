/**
 * سما AI — Unified Omni-Platform Bridge (Web / PWA / Android / iOS / Electron)
 * Auto-detects the active runtime environment and unifies file saving, sharing,
 * clipboard, notifications, status bar theming, haptics, back button, and connectivity.
 */

export type PlatformKind = 'electron' | 'android' | 'ios' | 'web';

export interface SaveFileRequest {
  fileName: string;
  mimeType: string;
  content: string;
  encoding: 'utf8' | 'base64';
}

export function detectPlatform(): PlatformKind {
  const w = window as unknown as Record<string, any>;
  if (w.SamaElectron?.isElectron) return 'electron';
  if (w.Capacitor?.getPlatform) {
    const p = String(w.Capacitor.getPlatform());
    if (p === 'android' || p === 'ios') return p;
  }
  if (w.SamaAndroidBridge) return 'android';
  return 'web';
}

export function getPlatformBridge() {
  const w = window as unknown as Record<string, any>;
  return w.SamaNative;
}
