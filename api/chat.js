export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const { message } = req.body || {};

  const host = "https://" + "https://googleapis.com";
  const path = "/v1beta/models/gemini-2.5-flash:generateContent?key=";
  const endpoint = host + path + encodeURIComponent(apiKey);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: "Kamu adalah InspireAI, asisten AI cerdas berbahasa Indonesia. Jawab ramah dan jelas:\n\n" + message }] }]
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(500).json({ error: data?.error?.message || "Gemini Error" });

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, tidak ada jawaban.";
    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
