
import React, { useState, useRef, useEffect, useCallback } from 'react';
import CameraPanel from './components/CameraPanel';
import VoiceChat from './components/VoiceChat';
import useChatbot from './hooks/useChatbot';
import GhostAvatar3D from './components/GhostAvatar3D';
import './App.css';

function App() {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [detectedObjects, setDetectedObjects] = useState([]);
  const [detectedHands, setDetectedHands] = useState([]);
  const [lastAnalysis, setLastAnalysis] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('Bağlanıyor...');
  const voiceChatRef = useRef(null);
  const { analyzeObjectsAndHands, isProcessing } = useChatbot();
  const lastAnalysisTime = useRef(0);

  // Backend bağlantı kontrolü
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch('http://localhost:3001/status');
        if (response.ok) {
          setConnectionStatus('Bağlandı ✅');
        } else {
          setConnectionStatus('Backend Bağlantısı Yok ❌');
        }
      } catch (error) {
        setConnectionStatus('Backend Sunucusu Kapalı ❌');
      }
    };
    checkConnection();
    const interval = setInterval(checkConnection, 10000);
    return () => clearInterval(interval);
  }, []);

  // Analiz fonksiyonu
  const performAnalysis = useCallback(async (objects, hands) => {
    if ((!objects || objects.length === 0) && (!hands || hands.length === 0)) return;
    try {
      const analysis = await analyzeObjectsAndHands(objects, hands);
      if (analysis) {
        setLastAnalysis(analysis);
        if (voiceChatRef.current && voiceChatRef.current.speak && !analysis.isError && analysis.message) {
          const shortMessage = analysis.message.length > 120
            ? analysis.message.substring(0, 120) + '...'
            : analysis.message;
          voiceChatRef.current.speak(shortMessage);
        }
      }
    } catch (error) {
      setLastAnalysis({ message: 'Analiz hatası: ' + error.message, isError: true, timestamp: new Date().toLocaleTimeString() });
    }
  }, [analyzeObjectsAndHands]);

  // Nesne algılandığında
  const handleObjectDetected = useCallback(async (objects) => {
    setDetectedObjects(objects);
    const now = Date.now();
    if (now - lastAnalysisTime.current > 20000 && objects.length > 0) {
      lastAnalysisTime.current = now;
      await performAnalysis(objects, detectedHands);
    }
  }, [detectedHands, performAnalysis]);

  // El algılandığında
  const handleHandDetected = useCallback(async (hands) => {
    setDetectedHands(hands);
    const now = Date.now();
    if (now - lastAnalysisTime.current > 20000 && hands.length > 0) {
      lastAnalysisTime.current = now;
      await performAnalysis(detectedObjects, hands);
    }
  }, [detectedObjects, performAnalysis]);

  // Manuel analiz tetikleme
  const triggerAnalysis = () => {
    if (detectedObjects.length > 0 || detectedHands.length > 0) {
      performAnalysis(detectedObjects, detectedHands);
    } else {
      if (voiceChatRef.current && voiceChatRef.current.speak) {
        voiceChatRef.current.speak('Şu anda analiz edilecek nesne veya el hareketi algılanmadı.');
      }
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(120deg, #232526 0%, #414345 100%)',
      fontFamily: 'Inter, Arial, sans-serif',
      margin: 0,
      padding: 0
    }}>
      {/* Header */}
      <header style={{
        padding: '24px 40px 16px 40px',
        background: 'rgba(30,34,90,0.95)',
        borderBottom: '1px solid #222',
        boxShadow: '0 2px 16px 0 rgba(0,0,0,0.08)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: 10
      }}>
        <div>
          <h1 style={{
            margin: 0,
            fontSize: '2.2rem',
            fontWeight: 800,
            letterSpacing: '-1px',
            background: 'linear-gradient(90deg, #00f5ff, #ff00f5, #00ff00)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 2px 24px #00f5ff33'
          }}>
            👻 Akıllı Etkileşimli Çocuk Asistanı
          </h1>
          <p style={{
            margin: '8px 0 0 0',
            fontSize: '1.1rem',
            color: '#b2f7ef',
            opacity: 0.85
          }}>
            Gelişmiş Yapay Zeka • Gerçek Zamanlı Analiz • Sesli İletişim
          </p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10 }}>
          <div style={{
            background: 'rgba(0,0,0,0.18)',
            padding: '8px 18px',
            borderRadius: '18px',
            fontSize: '1rem',
            color: connectionStatus.includes('✅') ? '#00ff99' : '#ff6b6b',
            fontWeight: 600,
            marginBottom: 6
          }}>
            🔗 {connectionStatus}
          </div>
          <button
            onClick={triggerAnalysis}
            disabled={isProcessing}
            style={{
              background: isProcessing
                ? 'linear-gradient(90deg, #95a5a6, #7f8c8d)'
                : 'linear-gradient(90deg, #e74c3c, #c0392b)',
              color: 'white',
              border: 'none',
              borderRadius: '22px',
              padding: '10px 28px',
              cursor: isProcessing ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              fontWeight: 700,
              boxShadow: '0 2px 12px rgba(0,0,0,0.12)',
              transition: 'all 0.2s'
            }}
          >
            {isProcessing ? '🔄 Analiz Ediliyor...' : '🔍 Güvenlik Analizi Yap'}
          </button>
        </div>
      </header>

      {/* Main Content - 3 Column Layout */}
      <main style={{
        display: 'grid',
        gridTemplateColumns: '1fr 420px 1fr',
        gap: '32px',
        padding: '40px 32px',
        minHeight: 'calc(100vh - 120px)'
      }}>
        {/* Left Panel - Camera */}
        <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            borderRadius: '18px',
            boxShadow: '0 2px 16px 0 rgba(0,0,0,0.10)',
            padding: 18,
            width: 420,
            maxWidth: '100%'
          }}>
            <CameraPanel
              onHandDetected={handleHandDetected}
              onObjectDetected={handleObjectDetected}
            />
          </div>
        </section>

        {/* Center Panel - Ghost Avatar & Status */}
        <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <div style={{
            background: 'linear-gradient(120deg, #232526 0%, #414345 100%)',
            borderRadius: '18px',
            boxShadow: '0 2px 16px 0 rgba(0,0,0,0.10)',
            padding: 18,
            width: 420,
            maxWidth: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 400
          }}>
              <GhostAvatar3D isListening={isListening} isSpeaking={isSpeaking} />
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.07)',
            borderRadius: '18px',
            boxShadow: '0 2px 16px 0 rgba(0,0,0,0.10)',
            padding: 18,
            width: 420,
            maxWidth: '100%'
          }}>
            <h4 style={{
              margin: '0 0 12px 0',
              textAlign: 'center',
              color: '#00ffff',
              fontWeight: 700
            }}>
              📊 Sistem Durumu
            </h4>
            <div style={{ fontSize: '1rem', lineHeight: 1.7 }}>
              <div><strong>👁️ Nesneler:</strong> {detectedObjects.length} algılandı</div>
              <div><strong>✋ Eller:</strong> {detectedHands.length} algılandı</div>
              <div><strong>🎤 Ses:</strong> {isListening ? 'Dinliyor' : isSpeaking ? 'Konuşuyor' : 'Bekliyor'}</div>
              <div><strong>🧠 AI:</strong> {isProcessing ? 'Çalışıyor' : 'Hazır'}</div>
            </div>
            {lastAnalysis && (
              <div style={{
                marginTop: 14,
                padding: 12,
                background: lastAnalysis.isError ? 'rgba(231,76,60,0.13)' : 'rgba(46,204,113,0.13)',
                borderRadius: 10,
                border: `1px solid ${lastAnalysis.isError ? '#e74c3c' : '#2ecc71'}`,
                fontSize: '0.97rem'
              }}>
                <div style={{ fontWeight: 700, marginBottom: 4 }}>
                  🤖 Son Analiz ({lastAnalysis.timestamp || ''}):
                </div>
                <div>
                  {lastAnalysis.message ? (
                    <>
                      {lastAnalysis.message.substring(0, 120)}
                      {lastAnalysis.message.length > 120 ? '...' : ''}
                    </>
                  ) : 'Analiz sonucu alınamadı'}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Panel - Voice Chat */}
        <section style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{
            background: 'rgba(255,255,255,0.04)',
            borderRadius: '18px',
            boxShadow: '0 2px 16px 0 rgba(0,0,0,0.10)',
            padding: 18,
            width: 420,
            maxWidth: '100%'
          }}>
            <VoiceChat
              ref={voiceChatRef}
              onListeningChange={setIsListening}
              onSpeakingChange={setIsSpeaking}
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer style={{
        padding: '18px 0',
        textAlign: 'center',
        color: '#b2f7ef',
        background: 'rgba(30,34,90,0.95)',
        fontSize: '1rem',
        borderTop: '1px solid #222',
        fontWeight: 600
      }}>
        🚀 Entegre AI Sistemi - El Takibi + Nesne Algılama + Ollama Chatbot + 3D Hayalet Avatar
        <div style={{ marginTop: 4, fontSize: '0.95rem', opacity: 0.7 }}>
          Powered by TensorFlow.js • React • Three.js • Ollama AI
        </div>
      </footer>
    </div>
  );
}

export default App;

// ...yalnızca ilk App fonksiyonu ve export default App satırı kalsın...
