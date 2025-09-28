import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';

export const SimpleVoiceChat = forwardRef(({ onListeningChange, onSpeakingChange }, ref) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [conversation, setConversation] = useState([]);
  const [recognition, setRecognition] = useState(null);
  const [synthesis, setSynthesis] = useState(null);

  useEffect(() => {
    // Speech Recognition kurulumu
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'tr-TR';

      rec.onstart = () => {
        setIsListening(true);
        onListeningChange?.(true);
      };

      rec.onend = () => {
        setIsListening(false);
        onListeningChange?.(false);
      };

      rec.onresult = (event) => {
        const speechResult = event.results[0][0].transcript;
        setTranscript(speechResult);
        handleUserSpeech(speechResult);
      };

      rec.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        onListeningChange?.(false);
      };

      setRecognition(rec);
    }

    // Speech Synthesis kurulumu
    if ('speechSynthesis' in window) {
      setSynthesis(window.speechSynthesis);
    }
  }, [onListeningChange]);

  const startListening = () => {
    if (recognition && !isListening) {
      recognition.start();
    }
  };

  const stopListening = () => {
    if (recognition && isListening) {
      recognition.stop();
    }
  };

  const speak = (text) => {
    if (synthesis && text) {
      // Mevcut konuşmayı durdur
      synthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'tr-TR';
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;

      utterance.onstart = () => {
        setIsSpeaking(true);
        onSpeakingChange?.(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        onSpeakingChange?.(false);
      };

      utterance.onerror = () => {
        setIsSpeaking(false);
        onSpeakingChange?.(false);
      };

      synthesis.speak(utterance);
    }
  };

  const handleUserSpeech = (speechText) => {
    // Konuşmayı sohbet geçmişine ekle
    setConversation(prev => [...prev, {
      type: 'user',
      text: speechText,
      timestamp: new Date()
    }]);

    // Basit yanıtlar
    let response = generateResponse(speechText);
    
    // Yanıtı sohbet geçmişine ekle
    setConversation(prev => [...prev, {
      type: 'assistant',
      text: response,
      timestamp: new Date()
    }]);

    // Yanıtı sesli olarak söyle
    speak(response);
  };

  const generateResponse = (userText) => {
    const text = userText.toLowerCase();
    
    if (text.includes('merhaba') || text.includes('selam')) {
      return 'Merhaba! Ben güvenlik asistanınızım. Size nasıl yardımcı olabilirim?';
    } else if (text.includes('güvenlik')) {
      return 'Güvenlik konularında size yardımcı olmak için buradayım. Kameradan algıladığım nesneleri analiz ediyorum.';
    } else if (text.includes('nasılsın')) {
      return 'İyiyim, teşekkür ederim! Çevrenizi güvenlik açısından takip ediyorum.';
    } else if (text.includes('teşekkür')) {
      return 'Rica ederim! Güvenliğiniz için buradayım.';
    } else if (text.includes('görüyor')) {
      return 'Evet, kamera ile çevrenizi izliyor ve nesneleri algılıyorum. Güvenli olup olmadığını kontrol ediyorum.';
    } else {
      return 'Anlıyorum. Kameradan aldığım verilerle güvenlik analizi yaparak size yardımcı oluyorum.';
    }
  };

  // Parent component'e metodları expose et
  useImperativeHandle(ref, () => ({
    speak,
    startListening,
    stopListening
  }));

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      color: 'white'
    }}>
      <h3 style={{ margin: '0 0 15px 0', color: '#fff' }}>💬 Sesli Sohbet</h3>
      
      {/* Sohbet geçmişi */}
      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '10px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '8px',
        marginBottom: '15px',
        maxHeight: '300px'
      }}>
        {conversation.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            color: 'rgba(255,255,255,0.6)',
            fontStyle: 'italic',
            padding: '20px'
          }}>
            🎤 Konuşmaya başlamak için "Dinle" butonuna basın
          </div>
        ) : (
          conversation.map((msg, index) => (
            <div key={index} style={{
              margin: '8px 0',
              padding: '8px 12px',
              borderRadius: '8px',
              background: msg.type === 'user' 
                ? 'rgba(33, 150, 243, 0.3)' 
                : 'rgba(76, 175, 80, 0.3)',
              border: `1px solid ${msg.type === 'user' ? '#2196F3' : '#4CAF50'}`,
              fontSize: '14px'
            }}>
              <strong>{msg.type === 'user' ? '👤 Siz:' : '🤖 Asistan:'}</strong>
              <div>{msg.text}</div>
            </div>
          ))
        )}
      </div>

      {/* Kontroller */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button 
          onClick={startListening}
          disabled={isListening || isSpeaking}
          style={{
            flex: 1,
            padding: '12px',
            background: isListening ? '#FF5722' : '#2196F3',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: isListening || isSpeaking ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            opacity: isListening || isSpeaking ? 0.6 : 1
          }}
        >
          {isListening ? '🎤 Dinliyor...' : '🎤 Dinle'}
        </button>

        <button 
          onClick={stopListening}
          disabled={!isListening}
          style={{
            padding: '12px 15px',
            background: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: !isListening ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            opacity: !isListening ? 0.6 : 1
          }}
        >
          ⏹️
        </button>
      </div>

      {/* Durum göstergesi */}
      <div style={{ 
        marginTop: '10px', 
        padding: '8px',
        background: 'rgba(0,0,0,0.3)',
        borderRadius: '5px',
        fontSize: '12px',
        textAlign: 'center'
      }}>
        {isListening && '🎤 Sizi dinliyorum...'}
        {isSpeaking && '🗣️ Konuşuyorum...'}
        {!isListening && !isSpeaking && '😊 Hazır'}
      </div>

      {/* Hızlı komutlar */}
      <div style={{ marginTop: '10px' }}>
        <div style={{ fontSize: '12px', marginBottom: '5px', opacity: 0.8 }}>
          Hızlı Komutlar:
        </div>
        <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => speak('Merhaba! Ben güvenlik asistanınızım.')}
            style={{
              padding: '4px 8px',
              background: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '10px'
            }}
          >
            👋 Selam
          </button>
          <button 
            onClick={() => speak('Çevrenizi güvenlik açısından kontrol ediyorum.')}
            style={{
              padding: '4px 8px',
              background: '#FF9800',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '10px'
            }}
          >
            🔍 Durum
          </button>
        </div>
      </div>
    </div>
  );
});

SimpleVoiceChat.displayName = 'SimpleVoiceChat';
