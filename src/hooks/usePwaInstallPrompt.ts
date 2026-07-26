import { useCallback, useEffect, useMemo, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

const DISMISS_KEY = 'magic-academy:pwa-install-dismissed';

function canUseSessionStorage() {
  return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined';
}

function readDismissedState() {
  if (!canUseSessionStorage()) return false;

  try {
    return window.sessionStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

function rememberDismissedState() {
  if (!canUseSessionStorage()) return;

  try {
    window.sessionStorage.setItem(DISMISS_KEY, '1');
  } catch {
    // ignore storage failures and keep the UI functional
  }
}

function clearDismissedState() {
  if (!canUseSessionStorage()) return;

  try {
    window.sessionStorage.removeItem(DISMISS_KEY);
  } catch {
    // ignore storage failures and keep the UI functional
  }
}

export function usePwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(readDismissedState);
  const [installBusy, setInstallBusy] = useState(false);

  useEffect(() => {
    if (dismissed) return;

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      clearDismissedState();
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setDismissed(true);
      clearDismissedState();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [dismissed]);

  const canInstall = useMemo(() => !dismissed && deferredPrompt !== null, [deferredPrompt, dismissed]);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return false;

    setInstallBusy(true);
    try {
      await deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      const accepted = result.outcome === 'accepted';

      if (accepted) {
        setDeferredPrompt(null);
        setDismissed(true);
      }

      return accepted;
    } finally {
      setInstallBusy(false);
    }
  }, [deferredPrompt]);

  const dismissInstall = useCallback(() => {
    setDismissed(true);
    setDeferredPrompt(null);
    rememberDismissedState();
  }, []);

  return {
    canInstall,
    dismissed,
    installBusy,
    dismissInstall,
    promptInstall,
  };
}