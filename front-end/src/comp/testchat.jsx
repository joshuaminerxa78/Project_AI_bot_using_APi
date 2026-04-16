import { useState } from 'react'
import axios from 'axios';
import '../comp/testchatdeign.css'

function testchat() {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);


  const handleSendMessage = async () => {
    if (inputValue.trim() === "" || loading) return;

    const currentPrompt = inputValue;
    const userMessage = { text: inputValue, sender: "user" };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:3000/api/generate', {
        prompt: currentPrompt
      });

      const botMessage = { text: response.data.text, sender: "bot" };
      setMessages((prev) => [...prev, botMessage]);

    } catch (error) {
      /*console.error("Error fetching AI response:", error);*/
     setMessages((prev) => [...prev, { text: "Error: AI is offline.", sender: "bot" }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="whatsapp-container">
      <header className="chat-header">
        <h3>botchat</h3>
      </header>

      <main className="chat-window">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.sender === "user" ? "sent" : "received"}`}>
            {msg.text}
          </div>
        ))}
        {loading && <div className="message received">...</div>}
      </main>

      <footer className="chat-input">
        <input
          type="text"
          placeholder="Type a message"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
        />
        <button className="send-btn" onClick={handleSendMessage} disabled={loading}>
          {loading ? "⌛" : "➤"}
        </button>
      </footer>
    </div>
  );
}

export default testchat;