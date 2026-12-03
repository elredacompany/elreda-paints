import React, { useState, useRef, useEffect } from 'react';
import {
  Bot, Sparkles, Send, Phone, MessageCircle, RotateCcw, Palette, ArrowRight
} from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';
import { OFFICIAL_JOTUN_PALETTE } from '../data/jotunColors';
import { JotunColor, Screen } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface SmartAdvisorScreenProps {
  onNavigate: (screen: Screen) => void;
  onOpenColorInCatalog?: (color: JotunColor) => void;
}

function normalizeArabicForMatch(value: string): string {
  return value.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u065F]/g, '').trim();
}

function extractMentionedJotunColors(text: string): JotunColor[] {
  if (!text) return [];
  const norm = normalizeArabicForMatch(text);
  const found: JotunColor[] = [];
  const seen = new Set<string>();
  for (const color of OFFICIAL_JOTUN_PALETTE) {
    if (seen.has(color.id)) continue;
    const codeRegex = new RegExp(`(?:^|\\D)${color.code}(?:\\D|$)`);
    const ar = normalizeArabicForMatch(color.nameAr);
    const en = color.nameEn.toLowerCase();
    if (codeRegex.test(text) || (ar.length >= 4 && norm.includes(ar)) || (en.length >= 4 && norm.includes(en))) {
      seen.add(color.id); found.push(color); if (found.length >= 6) break;
    }
  }
  return found;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: 'welcome-msg', role: 'assistant',
    text: `أهلاً بك في **الرضا للدهانات والديكور**!\nأنا المستشار الهندسي الذكي الخاص بك. يمكنك كتابة مساحة الأرضية (مثلاً: شقة 70 متر) وسأقوم بحساب الكميات التقريبية الدقيقة لك.`,
    timestamp: 'الآن',
  },
];

const SUGGESTED_QUESTIONS = [
  'شقة 70 متر أرضية محتاجة خامات إيه؟', 'عايز تفاصيل لون لايمستون 10341', 'إيه هو لون البريز 0552؟', 'إيه أسعاركم ومدة التنفيذ؟'
];

export function SmartAdvisorScreen({ onNavigate, onOpenColorInCatalog }: SmartAdvisorScreenProps) {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return;
    const handleResize = () => {
      if (window.visualViewport) { setViewportHeight(window.visualViewport.height); setTimeout(scrollToBottom, 100); }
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

    const userMsg: Message = { id: `user-${Date.now()}`, role: 'user', text, timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages); setInputText(''); setIsLoading(true); setIsTyping(true);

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

  const handleResetChat = () => { setMessages(INITIAL_MESSAGES); setInputText(''); };

  const formatMessageText = (text: string) => {
    return text.split('\n').map((line, idx) => {
      if (!line.trim()) return <div key={idx} className="h-2" />;
      
      const parts = line.split(/(\*\*.*?\*\*)/g);
      const renderedLine = parts.map((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={pIdx} className="font-bold text-[#c87a3e]">{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      if (line.trim().startsWith('*')) {
        return <li key={idx} className="ml-4 list-disc mb-1 text-sm leading-relaxed text-gray-700">{renderedLine}</li>;
      }
      return <p key={idx} className="mb-1 text-sm leading-relaxed text-gray-700">{renderedLine}</p>;
    });
  };

  return (
    <div style={viewportHeight ? { height: `${viewportHeight - 64}px` } : undefined} className="flex flex-col h-full w-full max-w-4xl mx-auto bg-[#fcfaf8] rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden border border-[#c87a3e]/20 relative">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-[#2c1e16] to-[#4a3325] text-white p-3 sm:px-5 flex items-center justify-between shrink-0 shadow-md z-10">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => onNavigate('home')} className="p-1.5 hover:bg-white/10 rounded-full transition"><ArrowRight className="w-5 h-5" /></button>
          <div className="relative">
            <div className="w-10 h-10 bg-[#c87a3e] rounded-full flex items-center justify-center shadow-inner">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-[#2c1e16] rounded-full"></span>
          </div>
          <div>
            <h2 className="font-bold text-sm">المستشار الذكي</h2>
            <p className="text-[10px] text-gray-300">شركة الرضا للدهانات</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => onNavigate('jotun_colors')} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition" title="كتالوج الألوان"><Palette className="w-4 h-4" /></button>
          <a href={`tel:${COMPANY_INFO.phone}`} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition" title="اتصال"><Phone className="w-4 h-4" /></a>
          <a href={COMPANY_INFO.whatsappUrl} target="_blank" rel="noopener noreferrer" className="p-2 bg-green-600/80 hover:bg-green-500 rounded-full transition" title="واتساب"><MessageCircle className="w-4 h-4" /></a>
          <button type="button" onClick={handleResetChat} className="p-2 bg-white/10 hover:bg-white/20 rounded-full transition" title="إعادة بدء"><RotateCcw className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isBot = msg.role === 'assistant';
          const mentionedColors = isBot ? extractMentionedJotunColors(msg.text) : [];
          return (
            <div key={msg.id} className={`flex ${isBot ? 'justify-start' : 'justify-start flex-row-reverse'} gap-2 animate-in fade-in duration-200`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm ${isBot ? 'bg-[#c87a3e]/10 text-[#c87a3e] border border-[#c87a3e]/20' : 'bg-gray-200 text-gray-600'}`}>
                {isBot ? <Bot className="w-5 h-5" /> : <User className="w-4 h-4" />}
              </div>
              <div className={`max-w-[85%] rounded-2xl p-3 shadow-sm ${isBot ? 'bg-white border border-gray-100 rounded-tl-sm' : 'bg-gradient-to-br from-[#c87a3e] to-[#a8612c] text-white rounded-tr-sm'}`}>
                <div className={`${isBot ? '' : 'text-white'}`}>
                  {isBot ? formatMessageText(msg.text) : msg.text}
                  
                  {/* Jotun Colors Buttons */}
                  {isBot && mentionedColors.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-100 flex flex-wrap gap-2">
                      {mentionedColors.map((color) => (
                        <button key={color.id} type="button" onClick={() => onOpenColorInCatalog ? onOpenColorInCatalog(color) : onNavigate('jotun_colors')} className="flex items-center gap-2 bg-[#faf5f0] hover:bg-[#c87a3e]/15 border border-[#c87a3e]/35 rounded-xl px-2.5 py-1.5 transition shadow-sm">
                          <span className="w-4 h-4 rounded-md border border-black/10 shrink-0" style={{ backgroundColor: color.hex }} />
                          <span className="text-[11px] font-bold text-[#1c1917]">{color.nameAr} <span className="font-mono text-[#9b4916]">{color.code}</span></span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className={`text-[10px] mt-1 block ${isBot ? 'text-gray-400 text-left' : 'text-white/70 text-right'}`}>{msg.timestamp}</span>
              </div>
            </div>
          );
        })}
        
        {isTyping && (
          <div className="flex justify-start gap-2">
             <div className="w-8 h-8 rounded-full bg-[#c87a3e]/10 text-[#c87a3e] border border-[#c87a3e]/20 flex items-center justify-center shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1.5">
              <span className="w-2 h-2 bg-[#c87a3e] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-2 h-2 bg-[#c87a3e] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-2 h-2 bg-[#c87a3e] rounded-full animate-bounce"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Questions */}
      <div className="px-3 py-2 bg-white border-t border-gray-100 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
        {SUGGESTED_QUESTIONS.map((q, i) => (
          <button key={i} type="button" disabled={isLoading} onClick={() => handleSendMessage(q)} className="shrink-0 text-[10px] sm:text-xs bg-gray-50 hover:bg-[#c87a3e]/10 text-gray-600 hover:text-[#9b4916] border border-gray-200 hover:border-[#c87a3e]/40 rounded-full px-3 py-1.5 transition active:scale-95 disabled:opacity-50 whitespace-nowrap">{q}</button>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white shrink-0">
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
          <button
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="h-12 w-12 bg-gradient-to-br from-[#c87a3e] to-[#a8612c] text-white rounded-xl flex items-center justify-center shadow-md hover:opacity-90 active:scale-95 transition disabled:opacity-50 flex-shrink-0"
          >
            <Send className="w-5 h-5 -ml-1 rotate-180" />
          </button>
        </form>
      </div>
    </div>
  );
}
