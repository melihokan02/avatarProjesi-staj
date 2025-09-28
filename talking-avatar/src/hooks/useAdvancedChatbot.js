import { useState } from 'react';

export const useAdvancedChatbot = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);

  const analyzeObjectsAndHands = async (objects, hands) => {
    if ((!objects || objects.length === 0) && (!hands || hands.length === 0)) {
      return null;
    }

    setIsProcessing(true);

    try {
      // Algılanan nesnelerin ve ellerin listesini oluştur
      const objectList = objects ? objects.map(obj => {
        const className = obj.class || 'Bilinmeyen nesne';
        const confidence = obj.score ? Math.round(obj.score * 100) : 0;
        return `${className} (%${confidence})`;
      }).join(', ') : '';
      
      const handCount = hands ? hands.length : 0;
      const handInfo = handCount > 0 ? `${handCount} el algılandı` : 'El algılanmadı';
      
      let prompt = `Kameradan şu veriler algılandı:\n`;
      
      if (objects && objects.length > 0) {
        prompt += `🎯 Nesneler: ${objectList}\n`;
      }
      
      if (hands && hands.length > 0) {
        prompt += `✋ Eller: ${handInfo}\n`;
      }
      
      prompt += `\nBu algılanan unsurlar çocuklar için güvenli mi? Eğitici bir değerlendirme yapın ve kısa, anlaşılır Türkçe cevap verin. Gerekirse güvenlik önerileri ekleyin.`;

      const messages = [
        {
          role: "system",
          content: "Sen çocuk güvenliği uzmanı bir AI asistansın. Kameradan algılanan nesneleri ve el hareketlerini değerlendirip, çocuklar için güvenli olup olmadığını samimi ve açık bir şekilde anlatıyorsun."
        },
        {
          role: "user",
          content: prompt
        }
      ];

      console.log('Ollama API\'ye istek gönderiliyor...');

      const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "qwen3:1.7b",
          messages: messages,
          stream: false
        }),
      });

      if (!response.ok) {
        throw new Error(`Chatbot sunucu hatası: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Ollama yanıtı alındı:', data);
      
      const result = {
        message: data.message?.content || "Güvenlik değerlendirmesi yapılamadı.",
        objects: objectList,
        handCount: handCount,
        timestamp: new Date()
      };

      // Sohbet geçmişine ekle
      setConversationHistory(prev => [...prev, {
        type: 'analysis',
        data: result,
        timestamp: new Date()
      }]);

      return result;

    } catch (error) {
      console.error("Chatbot API hatası:", error);
      
      let errorMessage = "Üzgünüm, şu anda analiz yapamıyorum. ";
      
      if (error.message.includes('fetch')) {
        errorMessage += "Ollama sunucusuna bağlanamıyorum. Lütfen Ollama'nın çalıştığından emin olun.";
      } else if (error.message.includes('11434')) {
        errorMessage += "AI sunucusu yanıt vermiyor. Lütfen bekleyin.";
      } else {
        errorMessage += "Bir hata oluştu: " + error.message;
      }
      
      const errorResult = {
        message: errorMessage,
        objects: objects ? objects.map(obj => obj.class || 'Bilinmeyen').join(', ') : '',
        handCount: hands ? hands.length : 0,
        error: error.message,
        isError: true
      };

      setConversationHistory(prev => [...prev, {
        type: 'error',
        data: errorResult,
        timestamp: new Date()
      }]);

      return errorResult;
    } finally {
      setIsProcessing(false);
    }
  };

  const askQuestion = async (question) => {
    setIsProcessing(true);

    try {
      const messages = [
        {
          role: "system",
          content: "Sen çocuk güvenliği uzmanı bir AI asistansın. Çocukların güvenliği, eğitimi ve gelişimi hakkında sorulara Türkçe ve anlaşılır şekilde cevap veriyorsun."
        },
        {
          role: "user",
          content: question
        }
      ];

      const response = await fetch("http://localhost:11434/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "qwen3:1.7b",
          messages: messages,
          stream: false
        }),
      });

      if (!response.ok) {
        throw new Error("Chatbot sunucu hatası: " + response.status);
      }

      const data = await response.json();
      
      const result = {
        message: data.message?.content || "Cevap alınamadı.",
        question: question,
        timestamp: new Date()
      };

      setConversationHistory(prev => [...prev, {
        type: 'question',
        data: result,
        timestamp: new Date()
      }]);

      return result;

    } catch (error) {
      console.error("Chatbot API hatası:", error);
      const errorResult = {
        message: "Üzgünüm, şu anda sorunuza cevap veremiyorum. Lütfen tekrar deneyin.",
        question: question,
        error: error.message
      };

      setConversationHistory(prev => [...prev, {
        type: 'error',
        data: errorResult,
        timestamp: new Date()
      }]);

      return errorResult;
    } finally {
      setIsProcessing(false);
    }
  };

  const clearHistory = () => {
    setConversationHistory([]);
  };

  return {
    analyzeObjectsAndHands,
    askQuestion,
    clearHistory,
    isProcessing,
    conversationHistory
  };
};
