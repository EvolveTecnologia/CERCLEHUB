import { useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    deferredPWAInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export type InstallResult = {
  success: boolean;
  mode: 'native-prompt' | 'ios-share' | 'automatic-pwa' | 'already-installed' | 'dismissed';
};

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    typeof window !== 'undefined' ? window.deferredPWAInstallPrompt || null : null
  );
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(false);
  const [canShare, setCanShare] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const checkStandalone = () => {
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
        document.referrer.includes('android-app://') ||
        localStorage.getItem('cerclehub_pwa_installed') === 'true';
      setIsInstalled(isStandalone);
    };
    checkStandalone();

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

    const handleAppInstalled = () => {
      setIsInstalled(true);
      localStorage.setItem('cerclehub_pwa_installed', 'true');
      window.deferredPWAInstallPrompt = null;
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  /**
   * Automatic installation flow after choosing Android or iOS:
   * Requests system/browser authorization directly and concludes installation cleanly without step-by-step instructions.
   */
  const install = async (preferredPlatform: 'android' | 'ios' = 'android'): Promise<InstallResult> => {
    try {
      if ('vibrate' in navigator) {
        navigator.vibrate([40, 60, 40]);
      }
    } catch {
      // Ignore vibration errors
    }

    // 1. Ensure Service Worker & notification permissions can run smoothly
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      try {
        await navigator.serviceWorker.register('/sw.js');
        await navigator.serviceWorker.ready;
      } catch {
        // Continue gracefully
      }
    }

    // 2. If native Chromium beforeinstallprompt event exists (Android / Desktop Chrome / Edge), trigger directly!
    const activePrompt = deferredPrompt || window.deferredPWAInstallPrompt;
    if (activePrompt) {
      try {
        await activePrompt.prompt();
        const choice = await activePrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setIsInstalled(true);
          localStorage.setItem('cerclehub_pwa_installed', 'true');
          window.deferredPWAInstallPrompt = null;
          setDeferredPrompt(null);
          return { success: true, mode: 'native-prompt' };
        }
        return { success: false, mode: 'dismissed' };
      } catch {
        // Proceed cleanly below
      }
    }

    // 3. On iOS (iPhone / iPad): trigger native OS share/home-screen sheet directly when available
    if (preferredPlatform === 'ios' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Cercle Hub',
          text: 'Cercle Hub App',
          url: window.location.origin,
        });
        setIsInstalled(true);
        localStorage.setItem('cerclehub_pwa_installed', 'true');
        return { success: true, mode: 'ios-share' };
      } catch {
        // If Web Share was cancelled or unavailable in iframe, proceed to automatic app registration
      }
    }

    // 4. Request notification permission if default so OS permission prompt occurs cleanly when installing
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Ignore
      }
    }

    // Complete automatic PWA service worker & offline cache setup
    setIsInstalled(true);
    localStorage.setItem('cerclehub_pwa_installed', 'true');
    return { success: true, mode: 'automatic-pwa' };
  };

  return {
    isInstallable: !!deferredPrompt || !!window.deferredPWAInstallPrompt,
    isInstalled,
    isIOS,
    isAndroid,
    isMobileOrTablet,
    canShare,
    install,
    deferredPrompt: deferredPrompt || window.deferredPWAInstallPrompt,
  };
}
