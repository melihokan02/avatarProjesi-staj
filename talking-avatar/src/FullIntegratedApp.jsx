import { useState, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment } from '@react-three/drei'
import { TestAvatar } from './components/TestAvatar.jsx'
import { SimpleVoiceChat } from './components/SimpleVoiceChat.jsx'
import HybridObjectDetection from './components/HybridObjectDetection.jsx'
import { useAdvancedChatbot } from './hooks/useAdvancedChatbot.js'

export function FullIntegratedApp() {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [showCamera, setShowCamera] = useState(true)
  const [detectedObjects, setDetectedObjects] = useState([])
  const [detectedHands, setDetectedHands] = useState([])
  const [lastAnalysis, setLastAnalysis] = useState(null)
  const [cameraStatus, setCameraStatus] = useState('Başlatılıyor...')
  
  const voiceChatRef = useRef(null)
  const { analyzeObjectsAndHands, askQuestion, isProcessing, conversationHistory } = useAdvancedChatbot()
  
  // Son analiz zamanını takip et (çok sık analiz etmeyi engellemek için)
  const lastAnalysisTime = useRef(0)

  // Nesne algılandığında
  const handleObjectDetected = async (objects) => {
    setDetectedObjects(objects)
    
    // 10 saniyede bir analiz et
    const now = Date.now()
    if (now - lastAnalysisTime.current > 10000) {
      lastAnalysisTime.current = now
      await performAnalysis(objects, detectedHands)
    }
  }

  // El algılandığında
  const handleHandDetected = async (hands) => {
    setDetectedHands(hands)
    
    // 10 saniyede bir analiz et
    const now = Date.now()
    if (now - lastAnalysisTime.current > 10000) {
      lastAnalysisTime.current = now
      await performAnalysis(detectedObjects, hands)
    }
  }

  // Analiz gerçekleştir
  const performAnalysis = async (objects, hands) => {
    if ((!objects || objects.length === 0) && (!hands || hands.length === 0)) return

    try {
      const analysis = await analyzeObjectsAndHands(objects, hands)
      if (analysis) {
        setLastAnalysis(analysis)
        
        // Avatar'a analiz sonucunu söylettir (hata durumunda kısa mesaj)
        if (voiceChatRef.current && voiceChatRef.current.speak) {
          if (analysis.isError) {
            voiceChatRef.current.speak("Analiz yaparken bir sorun oluştu.");
          } else if (analysis.message) {
            // Çok uzun mesajları kısalt
            const shortMessage = analysis.message.length > 150 
              ? analysis.message.substring(0, 150) + "..."
              : analysis.message;
            voiceChatRef.current.speak(shortMessage);
          }
        }
      }
    } catch (error) {
      console.error('Analiz hatası:', error)
      setLastAnalysis({
        message: "Analiz sırasında bir hata oluştu: " + error.message,
        isError: true
      });
    }
  }

  // Kamera durumu değiştiğinde
  const handleStatusChange = (status) => {
    setCameraStatus(status)
  }

  return (
    <div style={{ width: '100vw', height: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      {/* Header */}
      <div style={{ 
        padding: '15px', 
        color: 'white', 
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px' }}>🤖 AI Güvenlik Asistanı</h1>
          <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.8 }}>
            Nesne & El Algılama • Güvenlik Analizi • Sesli İletişim
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ fontSize: '12px', opacity: 0.7 }}>
            {isListening && '🎤 Dinliyor'} {isSpeaking && '🗣️ Konuşuyor'} {isProcessing && '🧠 Analiz ediyor'}
          </div>
          <button 
            onClick={() => setShowCamera(!showCamera)}
            style={{
              padding: '8px 15px',
              background: showCamera ? '#f44336' : '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontSize: '12px'
            }}
          >
            {showCamera ? '📷 Kamerayı Kapat' : '📷 Kamerayı Aç'}
          </button>
        </div>
      </div>

      {/* Ana İçerik */}
      <div style={{ 
        display: 'flex', 
        height: 'calc(100vh - 150px)',
        padding: '10px',
        gap: '10px'
      }}>
        
        {/* Sol Panel - Kamera & Algılama */}
        {showCamera && (
          <div style={{ 
            flex: '1',
            background: 'rgba(255,255,255,0.1)', 
            borderRadius: '10px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <HybridObjectDetection
              onObjectDetected={handleObjectDetected}
              onHandDetected={handleHandDetected}
              onStatusChange={handleStatusChange}
            />
          </div>
        )}

        {/* Orta Panel - 3D Avatar */}
        <div style={{ 
          flex: '1',
          background: 'rgba(255,255,255,0.1)', 
          borderRadius: '10px',
          position: 'relative'
        }}>
          <Canvas 
            camera={{ position: [0, 0, 5], fov: 45 }}
            style={{ background: 'transparent' }}
          >
            <ambientLight intensity={0.8} />
            <directionalLight position={[10, 10, 5]} intensity={1.2} />
            <pointLight position={[-10, -10, -5]} intensity={0.8} />
            
            <TestAvatar 
              isAnimating={isSpeaking}
              isListening={isListening}
              speechIntensity={0.7}
            />
            
            <OrbitControls 
              enablePan={false}
              enableZoom={true}
              enableRotate={true}
              minDistance={2}
              maxDistance={10}
            />
          </Canvas>
          
          {/* Avatar Durum */}
          <div style={{
            position: 'absolute',
            top: '10px',
            left: '10px',
            background: 'rgba(0,0,0,0.7)',
            color: 'white',
            padding: '8px',
            borderRadius: '5px',
            fontSize: '12px'
          }}>
            <div>🤖 Avatar Durumu:</div>
            <div>{isListening ? '🎤 Dinliyor' : isSpeaking ? '🗣️ Konuşuyor' : '😊 Bekliyor'}</div>
          </div>
        </div>

        {/* Sağ Panel - Sesli Sohbet */}
        <div style={{ 
          flex: '1',
          background: 'rgba(255,255,255,0.1)', 
          borderRadius: '10px',
          padding: '15px',
          overflow: 'auto'
        }}>
          <SimpleVoiceChat 
            ref={voiceChatRef}
            onListeningChange={setIsListening}
            onSpeakingChange={setIsSpeaking}
          />
        </div>
      </div>

      {/* Alt Panel - Analiz Sonuçları */}
      <div style={{ 
        padding: '10px', 
        background: 'rgba(0,0,0,0.4)',
        color: 'white',
        maxHeight: '120px',
        overflow: 'auto'
      }}>
        <div style={{ display: 'flex', gap: '20px', fontSize: '12px' }}>
          
          {/* Algılama Durumu */}
          <div style={{ flex: 1 }}>
            <strong>📊 Anlık Durum:</strong>
            <div>Kamera: {cameraStatus}</div>
            <div>Nesne: {detectedObjects.length} algılandı</div>
            <div>El: {detectedHands.length} algılandı</div>
          </div>
          
          {/* Son Analiz */}
          {lastAnalysis && (
            <div style={{ flex: 2 }}>
              <strong>🧠 Son AI Analizi:</strong>
              <div style={{ 
                background: lastAnalysis.isError 
                  ? 'rgba(255,0,0,0.2)' 
                  : 'rgba(255,255,255,0.1)', 
                padding: '5px', 
                borderRadius: '3px',
                marginTop: '5px',
                fontSize: '11px',
                borderLeft: lastAnalysis.isError 
                  ? '3px solid #ff4444' 
                  : '3px solid #44ff44'
              }}>
                {lastAnalysis.isError && '⚠️ '}
                {lastAnalysis.message.substring(0, 200)}
                {lastAnalysis.message.length > 200 && '...'}
              </div>
            </div>
          )}
          
          {/* Hızlı Komutlar */}
          <div style={{ flex: 1 }}>
            <strong>⚡ Hızlı Komutlar:</strong>
            <div style={{ display: 'flex', gap: '5px', marginTop: '5px' }}>
              <button 
                onClick={() => voiceChatRef.current?.speak('Merhaba! Ben güvenlik asistanınızım.')}
                style={{
                  padding: '3px 8px',
                  background: '#4CAF50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontSize: '10px'
                }}
              >
                🗣️ Selam Ver
              </button>
              <button 
                onClick={() => voiceChatRef.current?.startListening()}
                style={{
                  padding: '3px 8px',
                  background: '#2196F3',
                  color: 'white',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: 'pointer',
                  fontSize: '10px'
                }}
              >
                🎤 Dinle
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FullIntegratedApp
