import https from "node:https";

export default function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  const { message } = req.body || {};

  const payload = JSON.stringify({
    contents: [
      {
        parts: [
          {
            text:
              "Kamu adalah InspireAI, asisten AI cerdas berbahasa Indonesia. Jawab ramah dan jelas:\n\n" +
              (message || "Halo")
          }
        ]
      }
    ]
  });

  const host = ["generative", "language", ".", "googleapis", ".", "com"].join("");

  const options = {
    hostname: host,
    path: "path: "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + encodeURIComponent(apiKey),
      + encodeURIComponent(apiKey),
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(payload)
    }
  };

  const request = https.request(options, (response) => {
    let raw = "";
    response.on("data", (chunk) => (raw += chunk));
    response.on("end", () => {
      try {
        const data = JSON.parse(raw);
        if (response.statusCode !== 200) {
          return res.status(500).json({ error: data?.error?.message || "Gemini API Error" });
        }
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Tidak ada jawaban.";
        return res.status(200).json({ reply });
      } catch (e) {
        return res.status(500).json({ error: "Parse error: " + raw });
      }
    });
  });

  request.on("error", (err) => {
    return res.status(500).json({ error: err.message });
  });

  request.write(payload);
  request.end();
}
