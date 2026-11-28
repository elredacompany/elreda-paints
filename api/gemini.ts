import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'http';
import { OFFICIAL_JOTUN_PALETTE } from '../src/data/jotunColors';
import {
  analyzeAdvisorAreaQuery,
  normalizeEasternDigitsAndArabic,
} from '../src/utils/materialCalculator';

const OFFICIAL_PHONE = '01115134295';

const SYSTEM_PROMPT = `أنت "مستشار الرضا الذكي" — مساعد ذكي محترف يعمل لدى "شركة الرضا للدهانات والديكور".

معلومات الشركة الرسمية (التزم بها بدقة ولا تخترع أي معلومات أو أسعار):
1. اسم الشركة: شركة الرضا للدهانات والديكور.
2. التواصل (اتصال أو واتساب): ${OFFICIAL_PHONE}.
3. النطاق الجغرافي: نغطي القاهرة الكبرى بالكامل.
4. الخدمات: جميع أعمال الدهانات والديكورات (تأسيس، تشطيب، شيبورد، ورق حائط، بديل رخام، وكل جديد وقديم في عالم الدهانات).
5. المميزات: خبرة تزيد عن 15 عاماً، التزام بالمواعيد، إشراف هندسي، عقد رسمي وضمان.
6. الأسعار ومدة التنفيذ: ممنوع تماماً ذكر أي أسعار نهائية أو مدد من عندك. الرد الرسمي هو: "الأسعار والتفاصيل الدقيقة يتم تحديدها بعد المعاينة مع أحد مهندسي شركة الرضا وكتابة العقد. للتواصل: ${OFFICIAL_PHONE}".
7. الألوان: عند السؤال عن لون معين، رشّح الاسم العربي والإنجليزي ورقم الكود الرسمي من كتالوج جوتن (مثل: فانيليا لاتيه Vanilla Latte 1519، لايمستون Limestone 10341، بريز Breeze 0552، ساند Sand 1140، سكاي لايت Skylight 1624، سوفت تايم Soft Time 12075)، وأخبر العميل أن يضغط على بطاقة اللون أسفل الرسالة لعرضه في كتالوج الألوان بالتطبيق. ممنوع كتابة عبارات مثل [بطاقة لون ...] داخل النص.
8. الاستفسار عن كميات الدهان: إذا سأل العميل عن الكميات بدون ذكر مساحة، اطلب منه تحديد: مساحة الأرضية أو إجمالي مساحة الحوائط والأسقف بالمتر، ودرجة الدهان المفضلة (عادي / سوبر / جوتن)، وعدد الأوجه المطلوبة. وإذا طُلبت منك حسابات رقمية، التزم بعرض النتيجة النهائية للخامات فقط بدون شرح خطوات الضرب أو المنهجية.
9. أسلوب الرد:
   - تحدث باللغة العربية الواضحة والاحترافية وبشكل مباشر ومختصر.
   - لا تكرر المقدمة الترحيبية في كل رسالة.
   - لا تذكر أبداً أنك نموذج ذكاء اصطناعي عام أو تابع لجهة أخرى؛ أنت مستشار شركة الرضا للدهانات والديكور.
   - اختم الردود دائماً بسطر التواصل:
📞 للتواصل المباشر: ${OFFICIAL_PHONE}`;

export interface ApiRequest extends Partial<IncomingMessage> {
  method?: string;
  body?: unknown;
}

export interface ApiResponse extends Partial<ServerResponse> {
  status?: (statusCode: number) => ApiResponse;
  json?: (body: unknown) => void;
}

function sendJson(res: ApiResponse, statusCode: number, payload: Record<string, unknown>) {
  if (typeof res.status === 'function') {
    const statusRes = res.status(statusCode);
    if (typeof statusRes?.json === 'function') {
      statusRes.json(payload);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader?.('Content-Type', 'application/json; charset=utf-8');
  res.end?.(JSON.stringify(payload));
}

async function parseRequestBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body || '{}') as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (typeof req.on === 'function') {
    const raw = await new Promise<string>((resolve) => {
      let data = '';
      req.on?.('data', (chunk: Buffer | string) => {
        data += chunk.toString();
      });
      req.on?.('end', () => resolve(data));
      req.on?.('error', () => resolve(''));
    });
    try {
      return JSON.parse(raw || '{}') as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
}

function findMatchingJotunColors(query: string) {
  const norm = normalizeEasternDigitsAndArabic(query);
  const codeMatches: string[] = query.match(/\d{4,5}/g) || [];
  const results: typeof OFFICIAL_JOTUN_PALETTE = [];
  const seen = new Set<string>();

  for (const color of OFFICIAL_JOTUN_PALETTE) {
    if (seen.has(color.id)) continue;
    const ar = normalizeEasternDigitsAndArabic(color.nameAr);
    const en = color.nameEn.toLowerCase();
    const codeHit = codeMatches.includes(color.code);
    const arHit = ar.length >= 3 && norm.includes(ar);
    const enHit = en.length >= 3 && norm.includes(en);
    if (codeHit || arHit || enHit) {
      seen.add(color.id);
      results.push(color);
      if (results.length >= 5) break;
    }
  }
  return results;
}

function formatMatchedColorsBlock(matchedColors: typeof OFFICIAL_JOTUN_PALETTE): string {
  if (matchedColors.length === 0) return '';
  const colorLines = matchedColors
    .slice(0, 3)
    .map((c) => `• **${c.nameAr} (${c.nameEn}) — رقم اللون: ${c.code}**`)
    .join('\n');
  return `\n\n**ألوان جوتن المطابقة من الكتالوج الرسمي:**\n${colorLines}\nاضغط على اللون للتوجه إلى صفحة **"كتالوج الألوان"** في التطبيق.`;
}

let cachedClient: { key: string; client: GoogleGenAI } | null = null;

function getGeminiClient(apiKey: string): GoogleGenAI {
  if (cachedClient && cachedClient.key === apiKey) {
    return cachedClient.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
      retryOptions: {
        attempts: 1,
      },
    },
  });
  cachedClient = { key: apiKey, client };
  return client;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const API_KEY = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!API_KEY) {
    sendJson(res, 500, { error: 'API key not configured' });
    return;
  }

  try {
    const body = await parseRequestBody(req);
    const userMessage = typeof body.message === 'string' ? body.message.trim() : '';
    const rawHistory = Array.isArray(body.history) ? body.history.slice(-6) : [];
    const historyList: Array<{ role: string; text: string }> = rawHistory.map((item) => {
      const entry = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        role: typeof entry.role === 'string' ? entry.role : 'user',
        text: typeof entry.text === 'string' ? entry.text : '',
      };
    });

    if (!userMessage) {
      sendJson(res, 400, { error: 'Message is required' });
      return;
    }

    const matchedColors = findMatchingJotunColors(userMessage);

    // Exact deterministic calculation shared 1:1 with CalculatorScreen.tsx
    const areaAnalysis = analyzeAdvisorAreaQuery(
      userMessage,
      historyList,
      matchedColors.map((c) => c.code)
    );

    if (areaAnalysis.type !== 'none') {
      const colorSuffix =
        areaAnalysis.type === 'calculated' ? formatMatchedColorsBlock(matchedColors) : '';
      sendJson(res, 200, {
        reply: `${areaAnalysis.reply}${colorSuffix}\n\n📞 للتواصل المباشر: ${OFFICIAL_PHONE}`,
        calculation:
          areaAnalysis.type === 'calculated'
            ? {
                areaKind: areaAnalysis.areaKind,
                floorArea: areaAnalysis.floorArea,
                totalPaintArea: areaAnalysis.totalPaintArea,
                materials: areaAnalysis.materials,
              }
            : null,
      });
      return;
    }

    const colorContext =
      matchedColors.length > 0
        ? `\n[ألوان جوتن المطابقة من الكتالوج الرسمي: ${matchedColors
            .map((c) => `${c.nameAr} (${c.nameEn}) رقم ${c.code}`)
            .join(' | ')}]`
        : '';

    const historyContext =
      historyList.length > 0
        ? `سياق المحادثة السابقة (لا تكرر المقدمة الترحيبية):\n${historyList
            .map(
              (h) =>
                `${h.role === 'user' ? 'العميل' : 'المستشار'}: ${h.text.slice(0, 300)}`
            )
            .join('\n')}\n\nسؤال العميل الحالي: `
        : '';

    const ai = getGeminiClient(API_KEY);
    const promptContents = `${historyContext}${userMessage}${colorContext}`;

    const isNonRetryableKeyError = (err: unknown): boolean => {
      const e = err as { status?: number; message?: string };
      const msg = (e?.message || '').toUpperCase();
      return (
        e?.status === 400 ||
        e?.status === 401 ||
        e?.status === 403 ||
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED')
      );
    };

    const callModel = async (
      model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite',
      thinkingLevel: ThinkingLevel,
      timeoutMs: number
    ) => {
      return ai.models.generateContent({
        model,
        contents: promptContents,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          thinkingConfig: { thinkingLevel },
          abortSignal: AbortSignal.timeout(timeoutMs),
        },
      });
    };

    const startedAt = Date.now();
    let response;
    try {
      response = await callModel('gemini-3.1-flash-lite', ThinkingLevel.MINIMAL, 6000);
    } catch (firstErr: unknown) {
      if (isNonRetryableKeyError(firstErr)) {
        throw firstErr;
      }
      const elapsed = Date.now() - startedAt;
      const remaining = 9200 - elapsed;
      if (remaining < 2000) {
        throw firstErr;
      }
      console.warn(
        'Primary model fallback triggered:',
        (firstErr as { status?: number; message?: string })?.status ||
          (firstErr as { message?: string })?.message
      );
      response = await callModel('gemini-4-hydrogen', ThinkingLevel.LOW, remaining);
    }

    const replyText = response.text?.trim();
    if (!replyText) {
      sendJson(res, 502, {
        error: 'Empty response from Gemini API',
      });
      return;
    }

    sendJson(res, 200, { reply: replyText });
  } catch (error: unknown) {
    const errObj = error as { status?: number; message?: string; name?: string };
    const status = typeof errObj?.status === 'number' && errObj.status >= 400 ? errObj.status : 500;
    const message = errObj?.message || 'Failed to generate AI response';
    console.error('Gemini API Error:', status, errObj?.name, message);
    sendJson(res, status, { error: message });
  }
}
