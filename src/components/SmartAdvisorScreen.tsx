import React, { useState, useRef, useEffect } from 'react';
import { Bot, Sparkles, Send, Phone, MessageCircle, RotateCcw, Palette, ArrowRight } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';
import { OFFICIAL_JOTUN_PALETTE } from '../data/jotunColors';
import { JotunColor, Screen } from '../types';

interface Message { id: string; role: 'user' | 'assistant'; text: string; timestamp: string; }
interface SmartAdvisorScreenProps { onNavigate: (screen: Screen) => void; onOpenColorInCatalog?: (color: JotunColor) => void; }

const INITIAL_MESSAGES: Message[] = [{ id: 'welcome-msg', role: 'assistant', text: `أهلاً بك في **الرضا للدهانات والديكور**!\nنغطي **القاهرة الكبرى بالكامل**.`, timestamp: 'الآن' }];
const SUGGESTED_QUESTIONS = ['شقة 70 متر أرضية محتاجة خامات إيه؟', 'عايز تفاصيل لون لايمستون 10341', 'إيه هو لون البريز 0552؟', 'إيه أسعاركم ومدة التنفيذ؟'];

export function SmartAdvisorScreen({ onNavigate, onOpenColorInCatalog }: SmartAdvisorScreenProps) {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMsg: Message = { id: `user-${Date.now()}`, role: 'user', text, timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) };
    setMessages((prev) => [...prev, userMsg]); 
    setInputText(''); 
    setIsLoading(true);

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

      setMessages((prev) => [...prev, { id: botMsgId, role: 'assistant', text: data.reply, timestamp: botTimestamp }]);
    } catch (err: any) {
      // هنا بنظهر الخطأ الحقيقي باللغة اللي جاية من السيرفر
      setMessages((prev) => [...prev, { id: botMsgId, role: 'assistant', text: `خطأ: ${err.message}`, timestamp: botTimestamp }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full max-h-full w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-lg border overflow-hidden">
      <div className="bg-neutral-900 text-white p-3 flex justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={() => onNavigate('home')} className="p-1"><ArrowRight className="w-5 h-5" /></button>
          <Bot className="w-5 h-5" />
          <span className="font-bold text-sm">المستشار الذكي</span>
        </div>
        <button onClick={() => setMessages(INITIAL_MESSAGES)}><RotateCcw className="w-4 h-4" /></button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-3 rounded-xl max-w-[85%] text-sm ${msg.role === 'user' ? 'bg-[#c87a3e] text-white' : 'bg-white border'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && <div className="text-gray-500 text-sm">جاري التفكير...</div>}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="p-3 bg-white border-t flex gap-2 shrink-0">
        <input type="text" value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="اسأل..." className="flex-1 border p-2 rounded-lg" disabled={isLoading} />
        <button type="submit" disabled={isLoading} className="bg-[#c87a3e] text-white p-2 rounded-lg"><Send className="w-5 h-5" /></button>
      </form>
    </div>
  );
}
