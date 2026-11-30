export const config = { runtime: 'edge' };

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }
  try {
    const { message, history } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'API key is missing' }), { status: 500 });
    }

    const contents = history ? history.map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.text }]
    })) : [];
    
    contents.push({ role: 'user', parts: [{ text: message }] });

    // ✅ الطريقة الصحيحة لمفتاح AQ - باستخدام Vertex AI endpoint
    const projectId = 'bustling-psyche-516312-t4'; // Project ID بتاعك
    const url = `https://us-central1-aiplatform.googleapis.com/v1/projects/${projectId}/locations/us-central1/publishers/google/models/gemini-2.0-flash:generateContent`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({ contents }),
    });
    
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'Error from Gemini API');
    
    const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text || "عذراً، لم أستطع توليد رد.";

    return new Response(JSON.stringify({ reply: replyText }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
