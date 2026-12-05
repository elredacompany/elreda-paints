import React, { useState } from 'react';
import { Project, MaterialSettings } from '../types';
import { calculateProjectTotals, calculateMaterialEstimates, formatNum } from '../utils/calculations';
import { X, Calculator, Paintbrush, Layers, Coins, Share2, Printer, Check, MessageCircle, Shield, Hammer } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';

interface MaterialCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  onUpdateSettings: (settings: MaterialSettings) => void;
}

export const MaterialCalculatorModal: React.FC<MaterialCalculatorModalProps> = ({ isOpen, onClose, project, onUpdateSettings }) => {
  const [settings, setSettings] = useState<MaterialSettings>(project.materialSettings);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const totals = calculateProjectTotals(project.rooms);
  const estimates = calculateMaterialEstimates(totals.totalNetPaintArea, settings);

  const baseArea = 210;
  const ratio = totals.totalNetPaintArea / baseArea;
  const cardboardRolls = Math.max(1, Math.ceil(ratio * 2));
  const grindingStones = Math.max(1, Math.ceil(ratio * 2));

  const handleSettingChange = (field: keyof MaterialSettings, value: any) => {
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    onUpdateSettings(updated);
  };

  const handleCopyWhatsAppReport = () => {
    const reportText = `📋 *مقايسة دهانات وتشطيبات*\n👤 المشروع: ${project.name || 'مشروع جديد'}\n📐 إجمالي المساحة: ${totals.totalNetPaintArea} م²\n━━━━━━━━━━━━━━━━━━\n🪣 *تقدير الخامات:*\n• الدهان: ${estimates.bucketsCount} بستلة\n• السيلر: ${estimates.primerBuckets} بستلة\n• المعجون: ${estimates.puttyBags} شيكارة\n• كرتون حماية: ${cardboardRolls} لفة\n• حجر جلخ: ${grindingStones} حجر\n━━━━━━━━━━━━━━━━━━\n💰 *التكلفة:* ${formatNum(estimates.totalCost)} ${settings.currency}\n\n_تم الحساب بواسطة تطبيق الرضا_`;
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] overflow-hidden" dir="rtl">
        <div className="px-5 py-4 bg-gradient-to-r from-amber-50 to-white border-b border-slate-200 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center"><Calculator className="w-5 h-5" /></div>
            <div><h3 className="font-extrabold text-slate-900 text-lg">المقايسة وتقدير الخامات</h3><p className="text-xs text-slate-500">حساب الكميات وتكلفة المتر</p></div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
        </div>

        <div className="overflow-y-auto p-4 space-y-6">
          <div className="bg-gradient-to-r from-sky-600 to-teal-600 text-white p-4 rounded-2xl flex justify-between shadow-sm">
            <div><span className="text-xs text-sky-100 block">صافي المساحة</span><span className="text-3xl font-black">{formatNum(totals.totalNetPaintArea)}</span><span className="text-sm mr-1">م²</span></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-sky-50 p-4 rounded-2xl border border-sky-200 text-center">
              <span className="block text-xs font-bold text-sky-800 mb-1">بستلات الدهان</span>
              <span className="text-3xl font-black text-sky-900">{estimates.bucketsCount}</span><span className="text-xs mr-1">بستلة</span>
            </div>
            <div className="bg-teal-50 p-4 rounded-2xl border border-teal-200 text-center">
              <span className="block text-xs font-bold text-teal-800 mb-1">سيلر مائي</span>
              <span className="text-3xl font-black text-teal-900">{estimates.primerBuckets}</span><span className="text-xs mr-1">بستلة</span>
            </div>
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200 text-center">
              <span className="block text-xs font-bold text-amber-800 mb-1">شكاير معجون</span>
              <span className="text-3xl font-black text-amber-900">{estimates.puttyBags}</span><span className="text-xs mr-1">شيكارة</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="bg-orange-50 p-4 rounded-2xl border border-orange-200 flex justify-between items-center">
              <div><span className="block text-xs font-bold text-orange-800 flex items-center gap-1"><Shield className="w-3.5 h-3.5" /> كرتون حماية</span><p className="text-[11px] text-orange-600">لحماية الأرضية</p></div>
              <div className="text-left"><span className="text-3xl font-black text-orange-900">{cardboardRolls}</span><span className="text-xs mr-1">لفة</span></div>
            </div>
            <div className="bg-stone-100 p-4 rounded-2xl border border-stone-300 flex justify-between items-center">
              <div><span className="block text-xs font-bold text-stone-800 flex items-center gap-1"><Hammer className="w-3.5 h-3.5" /> حجر جلخ</span><p className="text-[11px] text-stone-600">لتسوية المحارة</p></div>
              <div className="text-left"><span className="text-3xl font-black text-stone-900">{grindingStones}</span><span className="text-xs mr-1">حجر</span></div>
            </div>
          </div>

          <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
            <h4 className="font-bold text-slate-800 text-sm mb-3">حساب التكلفة</h4>
            <div className="flex items-center gap-2">
              <input type="number" value={settings.pricePerMeter || ''} onChange={(e) => handleSettingChange('pricePerMeter', parseFloat(e.target.value) || 0)} placeholder="سعر المتر" className="w-full p-2 border rounded-xl font-bold" />
              <div className="bg-white px-4 py-2 rounded-xl border font-black text-emerald-700">{formatNum(estimates.totalCost)} {settings.currency}</div>
            </div>
            <div className="mt-4">
               <button onClick={handleCopyWhatsAppReport} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold flex justify-center items-center gap-2"><Share2 className="w-4 h-4" /> {copied ? 'تم النسخ!' : 'مشاركة المقايسة للواتساب'}</button>
            </div>
          </div>
        </div>
        <div className="p-4 border-t flex justify-end"><button onClick={onClose} className="px-6 py-2 bg-slate-800 text-white rounded-xl font-bold">إغلاق</button></div>
      </div>
    </div>
  );
};
