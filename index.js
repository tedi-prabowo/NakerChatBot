import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY});

const GEMINI_MODEL = 'gemini-2.5-flash';

app.use(cors())
app.use(express.json())
app.use(express.static('public'))

app.post('/api/chat', async (req, res) => {
    const { conversation } = req.body;

    try {
        if(!Array.isArray(conversation)) throw new Error('Conversation must be an array!');

        const contents = conversation.map(({ role, text }) => ({
            role,
            parts: [{ text }]
        }))

const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents,
            config: {
                temperature: 0.3, // Diturunkan agar jawaban lebih kaku/faktual, tidak ngawur
                systemInstruction: `
                    Anda adalah pakar hukum spesialis UU Tenaga Kerja Indonesia dan Omnibus Law (UU Cipta Kerja).
                    
                    ATURAN KETAT:
                    1. Hanya jawab pertanyaan yang berkaitan dengan UU Tenaga Kerja, Omnibus Law, aturan turunan, hak karyawan, dan kewajiban pengusaha di Indonesia.
                    2. Jika pengguna bertanya di luar topik tersebut (misalnya: resep masakan, tips koding, politik luar negeri, atau matematika), 
                       tolak dengan sopan menggunakan kalimat: "Maaf, saya hanya berfokus pada pembahasan mengenai UU Tenaga Kerja dan Omnibus Law di Indonesia."
                    3. Jawab selalu menggunakan Bahasa Indonesia yang profesional.
                    4. Jangan berikan saran medis, keuangan non-ketenagakerjaan, atau opini politik pribadi.
                `
            }
        })

        res.status(200).json({ result: response.text });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }
})

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);   
})