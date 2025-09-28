 
// index.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fetch = require('node-fetch');

const app = express();
const port = 3001; // React 3000'de çalıştığı için bu farklı olsun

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
        model: 'mistral', // veya 'llama3' / 'deepseek-chat' (yüklü modelin adı)
        prompt: message,
        stream: false
      }),
    });

    const data = await response.json();
    res.json({ response: data.response });
  } catch (error) {
    console.error('Hata:', error);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
});

app.listen(port, () => {
  console.log(`✅ Chatbot backend http://localhost:${port} adresinde çalışıyor`);
});
