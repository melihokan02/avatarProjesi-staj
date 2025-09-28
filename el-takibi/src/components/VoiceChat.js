import React, { useState, useCallback, useEffect, forwardRef, useImperativeHandle } from 'react';
import useChatbot from '../hooks/useChatbot';

const VoiceChat = forwardRef(({ onListeningChange, onSpeakingChange }, ref) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [conversation, setConversation] = useState([]);
  const [recognition, setRecognition] = useState(null);
  const [synthesis, setSynthesis] = useState(null);

  useImperativeHandle(ref, () => ({
    speak: (text) => {
      if (synthesis) {
        speak(text);
      }
    },
    startListening: () => {
      if (recognition && !isListening) {
        recognition.start();
      }
    },
    stopListening: () => {
      if (recognition && isListening) {
        recognition.stop();
      }
    }
  }));

  const speak = useCallback((text) => {
    if (synthesis && text) {
      // Önceki konuşmayı durdur
      synthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'tr-TR';
      utterance.rate = 0.9;
      utterance.pitch = 1;

      utterance.onstart = () => {
        setIsSpeaking(true);
        onSpeakingChange?.(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        onSpeakingChange?.(false);
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event.error);
        setIsSpeaking(false);
        onSpeakingChange?.(false);
      };

      synthesis.speak(utterance);
    }
  }, [synthesis, onSpeakingChange]);

  const handleUserSpeech = useCallback(async (speechText) => {
    console.log('Kullanıcı konuştu:', speechText);
    
    // Konuşmayı kaydet
    const newConversation = [...conversation, { 
      type: 'user', 
      text: speechText, 
      timestamp: new Date().toLocaleTimeString() 
    }];
    setConversation(newConversation);

    // Chatbot'a gönder
    try {
      const response = await fetch('http://localhost:3001/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: speechText }),
      });

      if (response.ok) {
        const data = await response.json();
        const botResponse = data.response;
        
        // Bot cevabını kaydet
        setConversation(prev => [...prev, { 
          type: 'bot', 
          text: botResponse, 
          timestamp: new Date().toLocaleTimeString() 
        }]);

        // Bot cevabını seslendir
        speak(botResponse);
      } else {
        speak('Özür dilerim, şu anda yanıt veremiyorum.');
      }
    } catch (error) {
      console.error('Chatbot iletişim hatası:', error);
      speak('Bağlantı sorunu yaşıyorum, lütfen daha sonra tekrar deneyin.');
    }
  }, [conversation, speak]);

  // Speech recognition için useEffect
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
  }, [onListeningChange, handleUserSpeech]);

  const toggleListening = () => {
    if (isListening) {
      recognition?.stop();
    } else {
      recognition?.start();
    }
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, #8e44ad 0%, #9b59b6 50%, #6c5ce7 100%)',
      borderRadius: '20px',
      padding: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
      border: '2px solid rgba(255,255,255,0.1)',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Panel Başlığı */}
      <div style={{
        color: 'white',
        textAlign: 'center',
        marginBottom: '20px'
      }}>
        <h3 style={{ 
          margin: '0', 
          fontSize: '18px',
          textShadow: '0 0 10px rgba(255,255,255,0.5)'
        }}>
          � Sesli Asistan
        </h3>
      </div>
      
      {/* Dinleme Kontrolleri */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '20px'
      }}>
        <button
          onClick={toggleListening}
          style={{
            background: isListening 
              ? 'linear-gradient(45deg, #e74c3c, #c0392b)' 
              : 'linear-gradient(45deg, #2ecc71, #27ae60)',
            color: 'white',
            border: 'none',
            borderRadius: '50px',
            padding: '15px 30px',
            fontSize: '16px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            transition: 'all 0.3s ease',
            boxShadow: '0 5px 15px rgba(0,0,0,0.3)',
            transform: isListening ? 'scale(1.05)' : 'scale(1)'
          }}
        >
          {isListening ? '�' : '🎤'} 
          {isListening ? 'Dinlemeyi Durdur' : 'Konuşmaya Başla'}
        </button>
      </div>

      {/* Durum Göstergeleri */}
      <div style={{
        textAlign: 'center',
        marginBottom: '15px'
      }}>
        {isListening && (
          <div style={{
            color: '#ffff00',
            fontWeight: 'bold',
            fontSize: '14px',
            animation: 'pulse 1s infinite'
          }}>
            🎧 Dinliyorum... Konuşabilirsiniz
          </div>
        )}
        {isSpeaking && (
          <div style={{
            color: '#00ffff',
            fontWeight: 'bold',
            fontSize: '14px',
            animation: 'pulse 1s infinite'
          }}>
            🔊 Konuşuyorum...
          </div>
        )}
        {!isListening && !isSpeaking && (
          <div style={{
            color: 'rgba(255,255,255,0.8)',
            fontSize: '14px'
          }}>
            😊 Hazır ve bekliyor
          </div>
        )}
      </div>

      {/* Son Transcript */}
      {transcript && (
        <div style={{
          background: 'rgba(255,255,255,0.2)',
          padding: '12px',
          borderRadius: '12px',
          marginBottom: '15px',
          fontSize: '14px',
          color: 'white'
        }}>
          <strong>🗣️ Son söylenen:</strong>
          <div style={{ marginTop: '5px', fontStyle: 'italic' }}>
            "{transcript}"
          </div>
        </div>
      )}

      {/* Konuşma Geçmişi */}
      <div style={{
        flex: 1,
        background: 'rgba(0,0,0,0.3)',
        borderRadius: '15px',
        padding: '15px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}>
        <div style={{
          color: 'white',
          fontSize: '14px',
          fontWeight: 'bold',
          marginBottom: '10px',
          textAlign: 'center'
        }}>
          💬 Sohbet Geçmişi
        </div>
        
        <div style={{
          flex: 1,
          overflowY: 'auto',
          paddingRight: '5px'
        }}>
          {conversation.length === 0 ? (
            <div style={{
              color: 'rgba(255,255,255,0.6)',
              fontStyle: 'italic',
              textAlign: 'center',
              marginTop: '20px'
            }}>
              Henüz konuşma yok.<br/>
              Mikrofon butonuna basıp konuşmaya başlayın! 🎤
            </div>
          ) : (
            conversation.map((msg, index) => (
              <div key={index} style={{
                marginBottom: '12px',
                padding: '12px',
                borderRadius: '12px',
                background: msg.type === 'user' 
                  ? 'linear-gradient(45deg, rgba(52, 152, 219, 0.8), rgba(41, 128, 185, 0.8))'
                  : 'linear-gradient(45deg, rgba(155, 89, 182, 0.8), rgba(142, 68, 173, 0.8))',
                color: 'white',
                boxShadow: '0 2px 10px rgba(0,0,0,0.2)'
              }}>
                <div style={{
                  fontSize: '12px',
                  fontWeight: 'bold',
                  marginBottom: '5px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span>
                    {msg.type === 'user' ? '👤 Sen' : '👻 Hayalet Asistan'}
                  </span>
                  <span style={{ opacity: 0.7 }}>
                    {msg.timestamp}
                  </span>
                </div>
                <div style={{ fontSize: '13px', lineHeight: '1.4' }}>
                  {msg.text}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Hızlı Komutlar */}
      <div style={{
        marginTop: '15px',
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap',
        justifyContent: 'center'
      }}>
        {['Merhaba', 'Analiz yap', 'Güvenlik durumu', 'Yardım'].map((command) => (
          <button
            key={command}
            onClick={() => handleUserSpeech(command)}
            style={{
              background: 'rgba(255,255,255,0.2)',
              color: 'white',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '15px',
              padding: '5px 12px',
              fontSize: '12px',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
          >
            {command}
          </button>
        ))}
      </div>
    </div>
  );
});

VoiceChat.displayName = 'VoiceChat';

export default VoiceChat;
