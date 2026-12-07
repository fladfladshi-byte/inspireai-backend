export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message } = req.body || {};
    if (!message) {
      return res.status(400).json({ error: "Pesan kosong" });
    }

    const apiKey = (process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY belum terbaca di Vercel" });
    }

    const endpoint =
      "https://googleapis.com" +
      encodeURIComponent(apiKey);

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text:
                  "Kamu adalah InspireAI, asisten AI cerdas berbahasa Indonesia. Jawab pertanyaan berikut secara ramah dan jelas:\n\n" +
                  message
              }
            ]
          }
        ]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: data?.error?.message || "Gemini API Error (" + response.status + ")"
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Maaf, tidak ada jawaban dari Gemini.";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({
      error: err.message + " (" + (err.cause?.message || "network error") + ")"
    });
  }
}
