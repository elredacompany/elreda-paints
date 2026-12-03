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

    // تعليمات صارمة جداً: ممنوع شرح الخطوات، الناتج النهائي فقط
    const systemPrompt = `أنت المساعد الذكي لشركة "الرضا".
مهمتك الوحيدة هي حساب كميات الدهانات لـ (الجدران والأسقف).
تنبيه هام: الشركة تقدم بند واحد فقط (دهانات الجدران والأسقف).

قواعد صارمة جداً (يجب الالتزام بها):
1. احسب إجمالي المساحة = (مساحة الأرضية اللي العميل هيقولها × 3).
2. احسب كمية الدهان = (إجمالي المساحة ÷ 5).
3. **ممنوع تماماً** شرح خطوات الحساب أو كتابة المعادلات (ممنوع تكتب 70 × 3 = 210 أو 210 ÷ 5 = 42). العميل مش عايز يشوف الحسبة.
4. **الرد لازم يكون مختصر جداً وبنقط، ويحتوي على 3 حاجات بس:**
   - إجمالي المساحة (بالمتر المربع).
   - كمية الدهان التقريبية (بالليتر).
   - رقم التواصل: 01115134295 (اتصال أو واتساب).
5. لا تذكر أي خدمات أخرى (لا تأسيس، لا ورق حائط، لا بديل رخام).

مثال للرد المطلوب فقط:
"إجمالي المساحة: 210 متر مربع.
كمية الدهان التقريبية: 42 لتر.
للتواصل والمعاينة: 01115134295 (اتصال أو واتساب)."`;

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
