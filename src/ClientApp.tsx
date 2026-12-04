import React, { useState } from 'react';
import { Screen } from './types';
import { HomeScreen } from './components/HomeScreen';
import { CalculatorScreen } from './components/CalculatorScreen';
import { ContactScreen } from './components/ContactScreen';
import { PortfolioScreen } from './components/PortfolioScreen';
import { JotunColorsScreen } from './components/JotunColorsScreen';
import { ReviewsScreen } from './components/ReviewsScreen';
import { FaqScreen } from './components/FaqScreen';
import { CustomerServiceScreen } from './components/CustomerServiceScreen';
import { FeedbackScreen } from './components/FeedbackScreen';
import { AboutScreen } from './components/AboutScreen';
import { TermsScreen } from './components/TermsScreen';
import { SplashScreen } from './components/SplashScreen';
import { SmartAdvisorScreen } from './components/SmartAdvisorScreen';
import { SmartOpenScreen } from './components/SmartOpenScreen';
import { PWAInstallBanner } from './components/PWAInstallBanner';
import { Navigation } from './components/Navigation';

export function ClientApp() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');

  const handleNavigate = (screen: Screen) => {
    setCurrentScreen(screen);
    window.scrollTo(0, 0); // عشان الصفحة تبدأ من فوق لما تتنقل
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative pb-16">
      {/* عرض الشاشة المطلوبة */}
      <div className="flex-1 w-full max-w-4xl mx-auto">
        {currentScreen === 'home' && <HomeScreen onNavigate={handleNavigate} />}
        {currentScreen === 'calculator' && <CalculatorScreen onNavigate={handleNavigate} />}
        {currentScreen === 'contact' && <ContactScreen onNavigate={handleNavigate} />}
        {currentScreen === 'portfolio' && <PortfolioScreen onNavigate={handleNavigate} />}
        {currentScreen === 'jotun_colors' && <JotunColorsScreen onNavigate={handleNavigate} />}
        {currentScreen === 'reviews' && <ReviewsScreen onNavigate={handleNavigate} />}
        {currentScreen === 'faq' && <FaqScreen onNavigate={handleNavigate} />}
        {currentScreen === 'customer_service' && <CustomerServiceScreen onNavigate={handleNavigate} />}
        {currentScreen === 'feedback' && <FeedbackScreen onNavigate={handleNavigate} />}
        {currentScreen === 'about' && <AboutScreen onNavigate={handleNavigate} />}
        {currentScreen === 'terms' && <TermsScreen onNavigate={handleNavigate} />}
        {currentScreen === 'splash' && <SplashScreen onNavigate={handleNavigate} />}
        {currentScreen === 'smart_advisor' && <SmartAdvisorScreen onNavigate={handleNavigate} />}
        {currentScreen === 'smart_open' && <SmartOpenScreen onNavigate={handleNavigate} />}
      </div>

      {/* شريط التنقل السفلي */}
      <Navigation currentScreen={currentScreen} onNavigate={handleNavigate} />

      {/* بانر تثبيت التطبيق (PWA) */}
      <PWAInstallBanner />
    </div>
  );
}
