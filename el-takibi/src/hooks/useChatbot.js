import { useState } from 'react';

const useChatbot = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [conversationHistory, setConversationHistory] = useState([]);

  const analyzeObjectsAndHands = async (objects, hands) => {
    setIsProcessing(true);
    
    try {
      // Analiz mesajı oluştur
      let analysisMessage = "Görüntü analizi: ";
      
      if (objects && objects.length > 0) {
        const objectList = objects.map(obj => `${obj.class} (%${Math.round(obj.score * 100)})`).join(', ');
        analysisMessage += `Algılanan nesneler: ${objectList}. `;
      }
      
      if (hands && hands.length > 0) {
        analysisMessage += `${hands.length} el algılandı. `;
      }

      // Güvenlik analizi için AI'ye sor
      const securityPrompt = `${analysisMessage} Bu durumda güvenlik açısından dikkat edilmesi gereken bir şey var mı? Kısa ve net bir analiz yap.`;
      
      const response = await fetch('http://localhost:3001/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: securityPrompt }),
      });

      if (response.ok) {
        const data = await response.json();
        const analysis = {
          message: data.response,
          objects: objects,
          hands: hands,
          timestamp: new Date().toLocaleTimeString(),
          isError: false
        };
        
        setConversationHistory(prev => [...prev, analysis]);
        return analysis;
      } else {
        throw new Error('Chatbot yanıt vermedi');
      }
    } catch (error) {
      console.error('Analiz hatası:', error);
      const errorAnalysis = {
        message: 'Analiz yapılırken bir sorun oluştu. Lütfen daha sonra tekrar deneyin.',
        isError: true,
        timestamp: new Date().toLocaleTimeString()
      };
      setConversationHistory(prev => [...prev, errorAnalysis]);
      return errorAnalysis;
    } finally {
      setIsProcessing(false);
    }
  };

  const askQuestion = async (question) => {
    setIsProcessing(true);
    
    try {
      const response = await fetch('http://localhost:3001/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: question }),
      });

      if (response.ok) {
        const data = await response.json();
        return data.response;
      } else {
        throw new Error('Chatbot yanıt vermedi');
      }
    } catch (error) {
      console.error('Soru sorma hatası:', error);
      return 'Özür dilerim, şu anda sorunuzu yanıtlayamıyorum.';
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    analyzeObjectsAndHands,
    askQuestion,
    isProcessing,
    conversationHistory
  };
};

export default useChatbot;
