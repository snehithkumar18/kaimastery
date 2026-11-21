import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share } from 'lucide-react';

export const InstallPwaBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [showIosGuide, setShowIosGuide] = useState(false);

  useEffect(() => {
    // Check if app is already running standalone as PWA
    const standaloneMode =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsStandalone(standaloneMode);

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Check if previously dismissed in this session
    const dismissed = sessionStorage.getItem('kai_pwa_banner_dismissed');
    if (dismissed) {
      setIsDismissed(true);
    }

    // Android/Desktop Chrome install event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else if (isIOS) {
      setShowIosGuide(true);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem('kai_pwa_banner_dismissed', 'true');
  };

  // Don't show if already in standalone mode or dismissed
  if (isStandalone || isDismissed) {
    return null;
  }

  // If neither Chrome install event fired nor is iOS, don't show to avoid annoying desktop users
  if (!deferredPrompt && !isIOS) {
    return null;
  }

  return (
    <div className="relative mx-3 sm:mx-auto max-w-lg mb-3 p-3.5 rounded-2xl bg-gradient-to-r from-[#111827] via-[#1E1B4B] to-[#111827] border border-purple-500/40 text-white shadow-lg flex flex-col gap-2 animate-fade-in z-20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-rose-600 flex items-center justify-center shrink-0 shadow-md">
            <Smartphone className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black tracking-tight text-white">Install Kai App</span>
              <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded bg-rose-600 text-white">
                PWA
              </span>
            </div>
            <p className="text-[11px] text-slate-300 leading-tight">
              Add to Home Screen for full-screen workouts & offline mode.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleInstallClick}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-purple-600 hover:from-rose-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-md active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
          <button
            onClick={handleDismiss}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* iOS Instructions Dropdown */}
      {showIosGuide && (
        <div className="mt-1 p-2.5 rounded-xl bg-black/60 border border-purple-400/30 text-[11px] text-slate-200 space-y-1">
          <p className="font-bold text-amber-300 flex items-center gap-1">
            <Share className="w-3 h-3" />
            <span>How to install on iPhone/iPad:</span>
          </p>
          <p>1. Tap the <strong>Share</strong> button at the bottom of Safari.</p>
          <p>2. Scroll down and tap <strong>'Add to Home Screen'</strong>.</p>
        </div>
      )}
    </div>
  );
};
