// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Download, X, Share } from 'lucide-react';

export function PWAInstallBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) return;

    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIOSDevice);

    // 1. لو الحدث اتمسك في index.html، نظهر البانر
    if (window.__deferredPWAInstallPrompt) {
      setShowBanner(true);
    }

    // 2. نستمع للحدث لو جه متأخر
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.__deferredPWAInstallPrompt = e;
      setShowBanner(true);
    };

    // 3. نستمع للحدث المخصص اللي جاي من index.html
    const handleCustomPrompt = () => {
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('alreda:beforeinstallprompt', handleCustomPrompt);

    // 4. لو آيفون، نظهر البانر بعد 3 ثواني
    if (isIOSDevice) {
      setTimeout(() => setShowBanner(true), 3000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('alreda:beforeinstallprompt', handleCustomPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      alert("لتثبيت التطبيق على الآيفون:\n1. اضغط على زرار المشاركة (Share) في أسفل المتصفح.\n2. اختر (إضافة إلى الشاشة الرئيسية) Add to Home Screen.");
    } else if (window.__deferredPWAInstallPrompt) {
      window.__deferredPWAInstallPrompt.prompt();
      const { outcome } = await window.__deferredPWAInstallPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowBanner(false);
      }
      window.__deferredPWAInstallPrompt = null;
    } else {
      alert("جاري تجهيز التطبيق... لو لم يظهر إشعار التثبيت، يرجى استخدام خيار (تثبيت التطبيق) من قائمة المتصفح (النقط الثلاثة).");
    }
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 z-50 bg-white border border-[#c87a3e]/30 rounded-2xl shadow-2xl p-4 flex items-center justify-between animate-in slide-in-from-bottom-5 duration-300" dir="rtl">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-[#c87a3e] rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm">
          {isIOS ? <Share className="w-5 h-5" /> : <Download className="w-5 h-5" />}
        </div>
        <div>
          <h4 className="font-bold text-sm text-gray-800">تثبيت تطبيق الرضا</h4>
          <p className="text-[11px] text-gray-500">
            {isIOS ? 'اضغط على المشاركة ثم "إضافة للشاشة"' : 'احصل على أفضل تجربة كتطبيق حقيقي'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={handleInstallClick} className="bg-[#c87a3e] hover:bg-[#a8612c] text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow-sm">
          {isIOS ? 'إرشادات' : 'تثبيت'}
        </button>
        <button onClick={() => setShowBanner(false)} className="p-1 text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
