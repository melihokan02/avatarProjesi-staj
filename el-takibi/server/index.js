const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fetch = require('node-fetch');

const app = express();
const port = 3001; 

app.use(cors());
app.use(bodyParser.json());

// POST endpoint – frontend'ten gelen soruyu Ollama'ya gönderiyoruz
app.post('/chat', async (req, res) => {
  const { message } = req.body;

  try {
    const response = await fetch('http://localhost:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3:1.7b', // Mevcut model adını kullan
        prompt: message,
        stream: false
      }),
    });

    const data = await response.json();
    res.json({ response: data.response });
  } catch (error) {
    console.error('Hata:', error);
    res.status(500).json({ error: 'Sunucu hatası. Ollama sunucusunun çalıştığından emin olun.' });
  }
});

app.get('/status', (req, res) => {
  res.json({ status: 'Chatbot backend çalışıyor', port: port });
});

app.listen(port, () => {
  console.log(`✅ Chatbot backend http://localhost:${port} adresinde çalışıyor`);
  console.log(`📝 Ollama sunucusunun http://localhost:11434 adresinde çalıştığından emin olun`);
});
