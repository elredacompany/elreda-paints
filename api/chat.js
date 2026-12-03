export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message } = req.body;
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ error: 'API key missing' });
    }

    // تعليمات صارمة جداً: قالب الرد المطلوب بالحرف + كميات شقة 70 متر كأساس
    const systemPrompt = `أنت المساعد الذكي والمستشار لشركة "الرضا".
مهمتك هي حساب كميات الدهانات (تأسيس وتشطيب) بناءً على مساحة الأرضية التي يذكرها العميل.
إجمالي المساحة = مساحة الأرضية × 3.

يجب أن يكون الرد مطابقاً للقالب التالي حرفياً (بدون أي شرح للحسابات أو كلام إضافي):

كميات التأسيس:
- السيلر: [الكمية] بستلة
- بطانة السقف: [الكمية] بستلة سيلر + [الكمية] بستلة بلاستيك
- بطانة الحوائط: [الكمية] بستلة سيلر + [الكمية] بستلة بلاستيك
- معجون 4 سوواكين (للحوائط): [الكمية] شكارة
- معجون ممتاز (فواصل جبسون بورد): [الكمية] شكارة
- السفرة: [الكمية] فرخ سنفرة + [الكمية] فرخ سنفرة دوكو

كميات التشطيب:
- تشطيب السقف: [الكمية] بستلة
- تشطيب الحوائط: [الكمية] بستلة

هذه الحسابات تقريبية وتخضع للمعاينة لتحديد الكميات النهائية بدقة 100%.
📞 للتواصل المباشر: 01115134295

---
[سر المهنة - لا تظهره للعميل]:
الكميات الأساسية لشقة 70 متر هي كالتالي:
- السيلر: 3
- بطانة السقف: 2 سيلر + 2 بلاستيك
- بطانة الحوائط: 2 سيلر + 2 بلاستيك
- معجون الحوائط: 18
- معجون جبسون: 2
- السفرة: 18 + 3
- تشطيب السقف: 3
- تشطيب الحوائط: 3

إذا ذكر العميل مساحة أكبر (مثلاً 100 متر)، قم بزيادة الكميات بنفس النسبة. وإذا ذكر مساحة أقل، قلل الكميات بنفس النسبة. (لا تكتب الحسابات للعميل، فقط الكميات النهائية).`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b", 
        messages: [
          { role: "system", content: systemPrompt }, 
          { role: "user", content: message }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || 'Error from Groq' });
    }

    return res.status(200).json({ reply: data.choices[0].message.content });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
