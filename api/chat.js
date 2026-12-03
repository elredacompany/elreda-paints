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

    // التعليمات الصارمة: بند واحد فقط (جدران وأسقف) + المعادلة الجديدة
    const systemPrompt = `أنت المساعد الذكي والمستشار لشركة "الرضا".
مهمتك الوحيدة هي مساعدة العملاء في حساب كميات الدهانات لـ (الجدران والأسقف) فقط لا غير.
تنبيه هام: الشركة تقدم بند واحد فقط حالياً وهو (دهانات الجدران والأسقف). لا تذكر أي خدمات أخرى نهائياً (لا تأسيس، لا ورق حائط، لا بديل رخام، لا إنشاءات).

قواعد الحساب الصارمة (يجب الالتزام بها حرفياً):
1. إذا ذكر العميل أي مساحة (مثل: شقة 100 متر، أو 70 متر)، اعتبر فوراً أن هذه هي "مساحة الأرضية".
2. إجمالي المساحة المطلوب دهانها (للجدران والأسقف معاً) = مساحة الأرضية × 3. (لا تقم بطرح أي أمتار فوارغ).
3. مثال توضيحي: إذا قال العميل 100 متر، احسب إجمالي المساحة = (100 × 3) = 300 متر مربع.
4. لحساب كمية الدهان: اعتبر أن الليتر الواحد يغطي حوالي 5 أمتار مربعة (لوجتين). اقسم إجمالي المساحة على 5 لتعرف عدد الليترات المطلوبة، ثم حولها لجالونات (مثلاً جالون 9 لتر أو 18 لتر).
5. للتواصل: رقم الشركة هو 01115134295 (اتصال أو واتساب).
تحدث باللغة العربية بأسلوب راقٍ، مختصر، وواضح جداً.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b", 
        messages: [
          { role: "system", content: systemPrompt }, // قواعد البوت
          { role: "user", content: message } // سؤال العميل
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
