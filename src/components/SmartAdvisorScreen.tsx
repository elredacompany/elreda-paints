// @ts-nocheck
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Sparkles, Send, Phone, MessageCircle, RotateCcw, Palette, ArrowRight, User } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';
import { OFFICIAL_JOTUN_PALETTE } from '../data/jotunColors';
import { JotunColor, Screen } from '../types';

export function SmartAdvisorScreen({ onNavigate, onOpenColorInCatalog }: any) {
  const [messages, setMessages] = useState<any[]>([
    {
      id: 'welcome-msg', role: 'assistant',
      // شيلنا النجوم من الرسالة الترحيبية
      text: `أهلاً بك في شركة الرضا للدهانات والديكور.\nأنا المستشار الهندسي الذكي الخاص بك. يمكنك كتابة مساحة الأرضية (مثلاً: شقة 70 متر) وسأقوم بحساب الكميات التقريبية الدقيقة لك.`,
      timestamp: 'الآن',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(null);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  // الكود ده هو السر اللي بيخلي الشاشة تصغر لما الكيبورد يفتح
  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    
    const handleResize = () => {
      if (window.visualViewport) {
        setViewportHeight(window.visualViewport.height);
        setTimeout(scrollToBottom, 100); // عشان ينزل لآخر رسالة بعد ما الكيبورد يفتح
      }
    };
    
    window.visualViewport.addEventListener('resize', handleResize);
    window.visualViewport.addEventListener('scroll', handleResize);
    
    return () => {
      window.visualViewport?.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('scroll', handleResize);
    };
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMsg = { id: `user-${Date.now()}`, role: 'user', text, timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) };
    setMessages((prev) => [...prev, userMsg]);
    setInputText(''); setIsLoading(true); setIsTyping(true);

    const botMsgId = `bot-${Date.now()}`;
    const botTimestamp = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server Error');

      setIsTyping(false);
      setMessages((prev) => [...prev, { id: botMsgId, role: 'assistant', text: data.reply, timestamp: botTimestamp }]);
    } catch (err: any) {
      setIsTyping(false);
      setMessages((prev) => [...prev, { id: `bot-fallback-${Date.now()}`, role: 'assistant', text: `عذراً، حدث خطأ في الاتصال. يرجى التواصل معنا على ${COMPANY_INFO.phone}`, timestamp: botTimestamp }]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleResetChat = () => { setMessages([]); setInputText(''); };

  // دالة تنسيق النص عشان تشيل أي نجوم وتظبط الشكل
  const formatMessageText = (text: string) => {
    const cleanText = text.replace(/\*\*/g, ''); // شيل أي ** لو جاية من البوت
    return cleanText.split('\n').map((line, idx) => {
      if (!line.trim()) return <div key={idx} className="h-2" />;
      
      if (line.trim().startsWith('•')) {
        return (
          <div key={idx} className="flex gap-2 mr-2 mb-1">
            <span className="text-[#c87a3e] font-bold mt-0.5">•</span>
            <span className="text-sm leading-relaxed text-gray-700 flex-1">{line.replace('•', '').trim()}</span>
          </div>
        );
      }

      if (line.includes('أولاً:') || line.includes('ثانياً:') || line.includes('ثالثاً:') || line.includes('رابعاً:') || line.includes('خامساً:') || line.includes('ملاحظة:') || line.includes('للتواصل:')) {
        return (
          <p key={idx} className="font-bold text-[#8b4513] text-sm mt-3 mb-1.5 border-b border-gray-100 pb-1">
            {line.trim()}
          </p>
        );
      }

      return <p key={idx} className="text-sm leading-relaxed text-gray-700 mb-1">{line}</p>;
    });
  };

  return (
    // هنا السر: استخدمنا viewportHeight عشان نتحكم في طول الشاشة
    <div 
      style={viewportHeight ? { height: `${viewportHeight - 20}px` } : { minHeight: '80vh' }} 
      className="flex flex-col w-full max-w-4xl mx-auto bg-[#faf9f6] rounded-2xl shadow-xl overflow-hidden relative"
    >
      
      {/* Header */}
      <div className="bg-gradient-to-r from-[#2c1e16] to-[#4a3325] text-white p-3 sm:px-5 flex items-center justify-between shrink-0 shadow-md z-10">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => onNavigate('home')} className="p-1.5 hover:bg-white/10 rounded-full transition"><ArrowRight className="w-5 h-5" /></button>
          <div className="relative">
            <div className="w-10 h-10 bg-[#c87a3e] rounded-full flex items-center justify-center shadow-inner"><Bot className="w-6 h-6 text-white" /></div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#2c1e16] rounded-full"></span>
          </div>
          <div>
            <h2 className="font-bold text-sm">المستشار الذكي</h2>
            <p className="text-[10px] text-gray-300">شركة الرضا للدهانات</p>
          </div>
        </div>
        <div className="flex gap-2">
          <a href={`tel:${COMPANY_INFO.phone}`} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition"><Phone className="w-4 h-4" /></a>
          <a href={COMPANY_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-green-600/80 hover:bg-green-500 rounded-full transition"><MessageCircle className="w-4 h-4" /></a>
          <button type="button" onClick={handleResetChat} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition"><RotateCcw className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isBot = msg.role === 'assistant';
          return (
            <div key={msg.id} className={`flex ${isBot ? 'justify-start' : 'justify-start flex-row-reverse'} gap-2 animate-in fade-in duration-200`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${isBot ? 'bg-[#c87a3e]/10 text-[#c87a3e] border border-[#c87a3e]/20' : 'bg-gray-200 text-gray-600'}`}>
                {isBot ? <Bot className="w-5 h-5" /> : <User className="w-4 h-4" />}
              </div>
              
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${isBot ? 'bg-white border border-gray-100 rounded-tl-sm' : 'bg-gradient-to-br from-[#c87a3e] to-[#a8612c] text-white rounded-tr-sm'}`}>
                <div className={`${isBot ? '' : 'text-white font-medium'}`}>
                  {isBot ? formatMessageText(msg.text) : msg.text}
                </div>
                <span className={`text-[10px] mt-1.5 block ${isBot ? 'text-gray-400 text-left' : 'text-white/70 text-right'}`}>{msg.timestamp}</span>
              </div>
            </div>
          );
        })}
        
        {isTyping && (
          <div className="flex justify-start gap-2">
             <div className="w-8 h-8 rounded-full bg-[#c87a3e]/10 text-[#c87a3e] border border-[#c87a3e]/20 flex items-center justify-center shadow-sm"><Bot className="w-5 h-5" /></div>
            <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1.5">
              <span className="w-2 h-2 bg-[#c87a3e] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-2 h-2 bg-[#c87a3e] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-2 h-2 bg-[#c87a3e] rounded-full animate-bounce"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t border-gray-100 shrink-0 pb-6">
        <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex items-end gap-2 max-w-4xl mx-auto">
          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="اكتب مساحة الأرضية (مثال: شقة 70 متر)..."
            disabled={isLoading}
            className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#c87a3e]/30 focus:border-[#c87a3e] transition disabled:opacity-50 text-gray-800"
          />
          <button type="submit" disabled={!inputText.trim() || isLoading} className="h-12 w-12 bg-gradient-to-br from-[#c87a3e] to-[#a8612c] text-white rounded-xl flex items-center justify-center shadow-md hover:opacity-90 active:scale-95 transition disabled:opacity-50 flex-shrink-0">
            <Send className="w-5 h-5 -ml-1 rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
}
