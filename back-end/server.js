import express from 'express';
import ollama from 'ollama';
/*import { GoogleGenerativeAI } from "@google/generative-ai";*/
import cors from 'cors'
import 'dotenv/config'

const app = express()
app.use(cors())
app.use(express.json())

/*const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });*/

/*const safety= [{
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
]*/

let chatHistory = [
  { role: 'system', 
    content: 'You are a direct assistant. If the user asks for a topic like math, explain it immediately. Do not give options or menus. Be brief.' }
];

app.post('/api/generate', async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "No prompt provided" });
    }

    chatHistory.push({ role: 'user', content: prompt }); 
    const response = await ollama.chat({
      model: 'llama3.2:1b', 
      messages: chatHistory,
      stream: false
    });

    chatHistory.push(response.message);

    if (chatHistory.length > 50) chatHistory = [chatHistory[0], ...chatHistory.slice(-10)];

    /*const result = await model.generateContent({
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
    res.json({ text: text });*/

    res.json({ text: response.message.content });

  } catch (error) {
    console.error("Ollama Error:", error);
    res.status(500).json({ error: "Local model failed to respond. Is Ollama running?" });

    /*console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Chatbot failed to respond" });*/
  }
});


const port = 3000;
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});