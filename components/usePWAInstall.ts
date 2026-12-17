import { useEffect, useState, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    deferredPWAInstallPrompt?: BeforeInstallPromptEvent | null;
    __cerclehubAppInstalled?: boolean;
  }
}

export type InstallResult = {
  success: boolean;
  mode:
    | 'native-prompt'
    | 'ios-share'
    | 'already-installed'
    | 'dismissed'
    | 'iframe-blocked'
    | 'android-browser-menu'
    | 'ios-safari-menu';
};

function checkRealStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    document.referrer.includes('android-app://') ||
    window.__cerclehubAppInstalled === true
  );
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    typeof window !== 'undefined' ? window.deferredPWAInstallPrompt || null : null
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => checkRealStandalone());
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    setIsInstalled(checkRealStandalone());
    if (window.deferredPWAInstallPrompt) {
      setDeferredPrompt(window.deferredPWAInstallPrompt);
    }

    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch(() => {});
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    const isAndroidDevice = /android/.test(ua);
    const isMobile = isIOSDevice || isAndroidDevice || /mobile|tablet/.test(ua) || window.innerWidth <= 1024;

    setIsIOS(isIOSDevice);
    setIsAndroid(isAndroidDevice);
    setIsMobileOrTablet(isMobile);
    setCanShare(typeof navigator.share === 'function');

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const promptEvent = e as BeforeInstallPromptEvent;
      window.deferredPWAInstallPrompt = promptEvent;
      setDeferredPrompt(promptEvent);
    };

    const handleCustomPromptReady = () => {
      if (window.deferredPWAInstallPrompt) {
        setDeferredPrompt(window.deferredPWAInstallPrompt);
      }
    };

    const handleAppInstalled = () => {
      window.__cerclehubAppInstalled = true;
      window.deferredPWAInstallPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
    };

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = () => {
      setIsInstalled(checkRealStandalone());
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('cerclehub:pwa-prompt-ready', handleCustomPromptReady);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('cerclehub:pwa-installed', handleAppInstalled);
    mediaQuery.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('cerclehub:pwa-prompt-ready', handleCustomPromptReady);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('cerclehub:pwa-installed', handleAppInstalled);
      mediaQuery.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, []);

  const waitForDeferredPrompt = (timeoutMs = 2200): Promise<BeforeInstallPromptEvent | null> => {
    if (window.deferredPWAInstallPrompt) {
      return Promise.resolve(window.deferredPWAInstallPrompt);
    }
    return new Promise((resolve) => {
      let resolved = false;
      const onReady = () => {
        if (resolved) return;
        if (window.deferredPWAInstallPrompt) {
          resolved = true;
          cleanup();
          resolve(window.deferredPWAInstallPrompt);
        }
      };
      const onNative = (e: Event) => {
        e.preventDefault();
        window.deferredPWAInstallPrompt = e as BeforeInstallPromptEvent;
        onReady();
      };
      const timer = window.setTimeout(() => {
        if (resolved) return;
        resolved = true;
        cleanup();
        resolve(window.deferredPWAInstallPrompt || null);
      }, timeoutMs);

      const cleanup = () => {
        window.clearTimeout(timer);
        window.removeEventListener('cerclehub:pwa-prompt-ready', onReady);
        window.removeEventListener('beforeinstallprompt', onNative);
      };

      window.addEventListener('cerclehub:pwa-prompt-ready', onReady);
      window.addEventListener('beforeinstallprompt', onNative);
    });
  };

  /**
   * Preserves synchronous browser user-gesture activation by calling prompt() / share() immediately
   * without any preceding awaits.
   */
  const install = useCallback(
    async (preferredPlatform: 'android' | 'ios' = 'android'): Promise<InstallResult> => {
      if (checkRealStandalone()) {
        setIsInstalled(true);
        return { success: true, mode: 'already-installed' };
      }

      const inIframe = (() => {
        try {
          return window.self !== window.top;
        } catch {
          return true;
        }
      })();

      // 1. iOS iPhone / iPad flow
      if (preferredPlatform === 'ios') {
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share({
              title: 'Cercle Hub',
              text: 'Cercle Hub App',
              url: window.location.origin,
            });
            return { success: true, mode: 'ios-share' };
          } catch (err: unknown) {
            const errorName = err instanceof Error ? err.name : '';
            if (errorName === 'AbortError') {
              return { success: false, mode: 'dismissed' };
            }
          }
        }
        if (inIframe) {
          return { success: false, mode: 'iframe-blocked' };
        }
        return { success: false, mode: 'ios-safari-menu' };
      }

      // 2. Android / Chromium native prompt (MUST run before any await to keep user activation)
      const immediatePrompt = deferredPrompt || window.deferredPWAInstallPrompt;
      if (immediatePrompt) {
        try {
          await immediatePrompt.prompt();
          const choice = await immediatePrompt.userChoice;
          if (choice.outcome === 'accepted') {
            window.__cerclehubAppInstalled = true;
            window.deferredPWAInstallPrompt = null;
            setDeferredPrompt(null);
            setIsInstalled(true);

            if ('Notification' in window && Notification.permission === 'default') {
              Notification.requestPermission().catch(() => {});
            }
            return { success: true, mode: 'native-prompt' };
          }
          return { success: false, mode: 'dismissed' };
        } catch {
          // Prompt may have been consumed or expired; clear and evaluate below
          window.deferredPWAInstallPrompt = null;
          setDeferredPrompt(null);
        }
      }

      // 3. If running inside an iframe preview, Chrome blocks beforeinstallprompt
      if (inIframe) {
        return { success: false, mode: 'iframe-blocked' };
      }

      // 4. Wait briefly in case Service Worker just finished registering and Chrome fires beforeinstallprompt
      if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
        navigator.serviceWorker
          .register('/sw.js', { scope: '/', updateViaCache: 'none' })
          .catch(() => {});
      }

      const latePrompt = await waitForDeferredPrompt(2000);
      if (latePrompt) {
        setDeferredPrompt(latePrompt);
        try {
          await latePrompt.prompt();
          const choice = await latePrompt.userChoice;
          if (choice.outcome === 'accepted') {
            window.__cerclehubAppInstalled = true;
            window.deferredPWAInstallPrompt = null;
            setDeferredPrompt(null);
            setIsInstalled(true);
            return { success: true, mode: 'native-prompt' };
          }
          return { success: false, mode: 'dismissed' };
        } catch {
          // If prompt() requires a fresh tap after waiting, prompt stays saved in deferredPrompt for instant retry
        }
      }

      return { success: false, mode: 'android-browser-menu' };
    },
    [deferredPrompt]
  );

  return {
    isInstallable: !!deferredPrompt || (typeof window !== 'undefined' && !!window.deferredPWAInstallPrompt),
    isInstalled,
    isIOS,
    isAndroid,
    isMobileOrTablet,
    canShare,
    install,
    deferredPrompt: deferredPrompt || (typeof window !== 'undefined' ? window.deferredPWAInstallPrompt || null : null),
  };
}
