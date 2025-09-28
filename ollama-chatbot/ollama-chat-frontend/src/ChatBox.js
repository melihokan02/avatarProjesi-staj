import React, { useState } from "react";

const ChatBox = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const handleSend = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");

    try {
      const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "qwen3:1.7b", // Ollama'da yüklü model adı
          messages: newMessages,
          stream:false
        }),
      });

      if (!response.ok) {
        throw new Error("Sunucu hatası: " + response.status);
      }

      const data = await response.json();

      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: data.message?.content || "Bot cevap veremedi.",
        },
      ]);
    } catch (error) {
      console.error("API hatası:", error);
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Hata oluştu: " + error.message,
        },
      ]);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "600px", margin: "auto" }}>
      <h2>ChatBot 🤖</h2>
      <div
        style={{
          border: "1px solid #ccc",
          padding: "10px",
          height: "300px",
          overflowY: "auto",
          marginBottom: "10px",
        }}
      >
        {messages.map((msg, idx) => (
          <div key={idx}>
            <strong>{msg.role === "user" ? "Sen" : "Bot"}:</strong>{" "}
            {msg.content}
          </div>
        ))}
      </div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && handleSend()}
        style={{ width: "80%", marginRight: "10px" }}
      />
      <button onClick={handleSend}>Gönder</button>
    </div>
  );
};

export default ChatBox;