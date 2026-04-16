import express from 'express';
import { GoogleGenerativeAI } from "@google/generative-ai";
import cors from 'cors'
import 'dotenv/config'

const app = express()
app.use(cors())
app.use(express.json())

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

const safety= [{
  category: "HARM_CATEGORY_HATE_SPEECH",
  threshold: "BLOCK_LOW_AND_ABOVE",
}, 
{
    category: "HARM_CATEGORY_HARASSMENT",
    threshold: "BLOCK_LOW_AND_ABOVE",
  },
  {
    category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
    threshold: "BLOCK_LOW_AND_ABOVE",
  },
  {
    category: "HARM_CATEGORY_DANGEROUS_CONTENT",
    threshold: "BLOCK_LOW_AND_ABOVE",
  }
]

app.post('/api/generate', async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "No prompt provided" });
    }

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      safetySettings: safety
    });

     const response = await result.response;

     if (!response.candidates || response.candidates.length === 0 || response.candidates[0].finishReason === "SAFETY") {
      return res.status(400).json({ 
        error: "Content was flagged and blocked by safety filters." 
      });
    }

    const text = result.response.text();
    res.json({ text: text });

  } catch (error) {
    console.error("Gemini API Error:",error);
    res.status(500).json({ error: "Chatbot failed to respond" });
  }
});


const port = 3000;
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});