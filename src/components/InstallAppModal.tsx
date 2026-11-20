'use client';

import React, { useState, useEffect } from 'react';
import { Smartphone, Monitor, Download, CheckCircle2, X, Share2, Sparkles } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstallAppModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [activePlatform, setActivePlatform] = useState<'android' | 'desktop'>('desktop');

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
        onClose();
      }
      setDeferredPrompt(null);
    } else {
      alert(
        'To install on your Desktop or Android phone:\n\n1. In Chrome/Edge, click the (⋮) menu or the Install icon in the address bar.\n2. Tap "Install The Cloud Kitchen" or "Add to Home Screen".'
      );
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-stone-200">
        <div className="flex items-center justify-between border-b border-stone-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-black text-lg text-stone-900">Get The Cloud Kitchen App</h2>
              <p className="text-xs text-stone-500">Zero App Store downloads · Instant 1-tap launch</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-700 text-sm font-bold p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Platform switcher tabs */}
        <div className="grid grid-cols-2 gap-2 bg-stone-100 p-1.5 rounded-2xl text-xs font-bold">
          <button
            onClick={() => setActivePlatform('desktop')}
            className={`flex items-center justify-center gap-2 py-2 rounded-xl transition-all ${
              activePlatform === 'desktop'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Monitor className="w-4 h-4 text-orange-600" />
            <span>Desktop (Windows/Mac)</span>
          </button>

          <button
            onClick={() => setActivePlatform('android')}
            className={`flex items-center justify-center gap-2 py-2 rounded-xl transition-all ${
              activePlatform === 'android'
                ? 'bg-white text-stone-900 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Smartphone className="w-4 h-4 text-emerald-600" />
            <span>Android Phone (APK/PWA)</span>
          </button>
        </div>

        {/* Desktop Instructions */}
        {activePlatform === 'desktop' && (
          <div className="space-y-4 text-xs text-stone-700">
            <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 space-y-2">
              <span className="font-extrabold text-orange-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-orange-600" />
                <span>Save Directly on Your Windows / Mac Desktop</span>
              </span>
              <p className="text-stone-600 leading-relaxed">
                Run The Cloud Kitchen as an independent desktop software application without opening a browser tab. Fast, zero memory bloat, and offline ready.
              </p>
            </div>

            <ol className="list-decimal pl-5 space-y-2 text-stone-600">
              <li>
                Click the <strong>&ldquo;Install Desktop App&rdquo;</strong> button below, or click the install icon (🖥️) in your browser address bar.
              </li>
              <li>
                Click <strong>&ldquo;Install&rdquo;</strong> in the pop-up prompt.
              </li>
              <li>
                The app icon will immediately appear on your Windows Desktop and Start Menu for instant access.
              </li>
            </ol>

            <button
              onClick={handleInstallClick}
              className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-orange-400" />
              <span>Install Desktop App Now</span>
            </button>
          </div>
        )}

        {/* Android / Mobile Instructions */}
        {activePlatform === 'android' && (
          <div className="space-y-4 text-xs text-stone-700">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
              <span className="font-extrabold text-emerald-950 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-600" />
                <span>Direct Android WebAPK / Home Screen App</span>
              </span>
              <p className="text-stone-600 leading-relaxed">
                Enjoy a full screen Android app experience without downloading bloated 60MB Play Store apps. Zero storage wasted.
              </p>
            </div>

            <div className="space-y-2 bg-stone-50 p-4 rounded-xl border border-stone-200">
              <div className="font-bold text-stone-900">How to install on Android Chrome:</div>
              <p className="text-stone-600">
                1. Tap the three dots (⋮) at the top right of Chrome.<br />
                2. Tap <strong>&ldquo;Install App&rdquo;</strong> or <strong>&ldquo;Add to Home Screen&rdquo;</strong>.<br />
                3. The official APK-powered icon will be placed directly onto your phone screen!
              </p>
            </div>

            <button
              onClick={handleInstallClick}
              className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Prompt Android App Install</span>
            </button>
          </div>
        )}

        <div className="border-t border-stone-100 pt-3 text-center">
          <p className="text-[11px] text-stone-400">
            Progressive Web Application (PWA) standard · Free & lightweight
          </p>
        </div>
      </div>
    </div>
  );
}
