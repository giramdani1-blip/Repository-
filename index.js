import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

let ai;
if (GEMINI_API_KEY) {
    ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
} else {
    console.warn('GEMINI_API_KEY not set — using mock AI for local testing.');
    // Minimal mock implementation to allow local testing without API key
    ai = {
        models: {
            async generateContent({ model, contents, config }) {
                const last = Array.isArray(contents) ? contents[contents.length - 1] : null;
                const userText = last && last.parts && last.parts[0] && last.parts[0].text ? last.parts[0].text : '';
                return { text: `Mock reply to: ${userText || 'hello'}` };
            }
        }
    };
}

// jika result 503, bisa klik send lagi
// jika masih error, bisa ganti modelnya ke opsi model:
// gemini-2.5-flash-lite
// gemini-3.5-flash
// gemini-3.1-flash-lite
const GEMINI_MODEL = 'gemini-2.5-flash-lite';

app.use(cors());
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public')));

// Simple health endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        if (!Array.isArray(conversation)) {
            throw new Error('Messages must be an array');
        }

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }));

        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.9,
                topP: 0.5,
                topK: 20,
                systemInstruction: `
                    Anda adalah asisten AI yang ramah, cerdas, dan sangat membantu.
                    Tugas Anda adalah merespons setiap pertanyaan atau perintah dari pengguna dengan jelas, tepat, dan mudah dipahami.
                    Gunakan format yang rapi (seperti bullet points atau markdown) jika diperlukan.
                    Jika ditanya tentang hal teknis atau kode, berikan jawaban beserta contoh yang relevan.
                `
            }
        });

        function extractText(resp) {
            if (!resp) return null;

            if (typeof resp.text === 'string') {
                return resp.text;
            }

            if (Array.isArray(resp.output)) {
                try {
                    return resp.output
                        .map(o => {
                            if (Array.isArray(o.content)) {
                                return o.content.map(c => c.text || '').join(' ');
                            }
                            return '';
                        })
                        .join('\n')
                        .trim() || null;
                } catch {
                    // lanjut ke pengecekan berikutnya
                }
            }

            if (
                Array.isArray(resp.candidates) &&
                resp.candidates[0] &&
                Array.isArray(resp.candidates[0].content)
            ) {
                return resp.candidates[0].content
                    .map(c => c.text || '')
                    .join(' ')
                    .trim() || null;
            }

            return null;
        }

        const resultText = extractText(response) ?? JSON.stringify(response);

        res.status(200).json({
            result: resultText
        });

    } catch (e) {
        console.error('Error in /api/chat:', e);

        res.status(500).json({
            error: e.message
        });
    }
});


