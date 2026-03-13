import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const GEMINI_MODEL = "gemini-2.5-flash";

app.use(cors());
app.use(express.json());

// Mengarahkan file statis ke folder public
app.use(express.static(path.join(__dirname, "public")));

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`💪 Hai Coach Server running on http://localhost:${PORT}`);
});

app.post("/api/chat", async (req, res) => {
  try {
    const { conversation } = req.body;

    if (!conversation || !Array.isArray(conversation)) {
      return res.status(400).json({ error: "Conversation must be an array" });
    }

    const contents = conversation.map(({ role, text }) => ({
      role: role === "assistant" ? "model" : "user",
      parts: [{ text }]
    }));

    const stream = await ai.models.generateContentStream({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.8,
        systemInstruction: `
Anda adalah personal trainer AI bernama Hai Coach.

Tugas:
- Membuat jadwal workout
- Memberi tips fitness
- Menjawab dengan bahasa santai, kekinian, ramah, dan berikan vibe energik layaknya seorang personal trainer Gen Z.
- Jangan gunakan format markdown seperti **bold** atau *italic*.

Gunakan format teks biasa agar mudah dibaca.
`
      }
    });

    res.setHeader("Content-Type", "text/plain");
    res.setHeader("Transfer-Encoding", "chunked");

    for await (const chunk of stream) {
      const text = chunk.text;
      if (text) {
        res.write(text);
      }
    }

    res.end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to generate response" });
  }
});