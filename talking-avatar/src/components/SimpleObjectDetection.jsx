import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';

const SimpleObjectDetection = ({ onObjectDetected, onHandDetected, onStatusChange }) => {
  const webcamRef = useRef(null);
  const [cameraError, setCameraError] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    onStatusChange?.('Kamera başlatılıyor...');
  }, [onStatusChange]);

  const handleUserMedia = (stream) => {
    console.log('Kamera başarıyla başlatıldı:', stream);
    setCameraActive(true);
    setCameraError(null);
    onStatusChange?.('✅ Kamera aktif - TensorFlow modelleri yükleniyor...');
    
    // Basit nesne algılama simülasyonu
    setTimeout(() => {
      onStatusChange?.('🎯 Nesne algılama hazır');
      startSimpleDetection();
    }, 2000);
  };

  const handleUserMediaError = (error) => {
    console.error('Kamera hatası:', error);
    setCameraError(error.message);
    setCameraActive(false);
    onStatusChange?.('❌ Kamera hatası: ' + error.message);
  };

  const startSimpleDetection = () => {
    // Basit algılama simülasyonu - gerçek TensorFlow olmadan
    const interval = setInterval(() => {
      if (webcamRef.current?.video?.readyState === 4) {
        // Simüle edilmiş nesne algılama
        const mockObjects = [
          {
            class: 'person',
            score: 0.85,
            bbox: [100, 100, 200, 300]
          }
        ];
        
        // Mock data gönder
        if (onObjectDetected && Math.random() > 0.7) {
          onObjectDetected(mockObjects);
        }
        
        // Mock el algılama
        if (onHandDetected && Math.random() > 0.8) {
          const mockHands = [{
            landmarks: Array(21).fill().map((_, i) => [
              200 + Math.random() * 100, 
              200 + Math.random() * 100
            ])
          }];
          onHandDetected(mockHands);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  };

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Webcam */}
      <Webcam
        ref={webcamRef}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        }}
        videoConstraints={{
          width: 640,
          height: 480,
          facingMode: 'user'
        }}
        onUserMedia={handleUserMedia}
        onUserMediaError={handleUserMediaError}
        mirrored={true}
      />
      
      {/* Kamera durumu */}
      <div style={{
        position: 'absolute',
        top: 10,
        right: 10,
        background: 'rgba(0,0,0,0.7)',
        color: 'white',
        padding: '5px 10px',
        borderRadius: '5px',
        fontSize: '12px'
      }}>
        {cameraActive ? '🟢 Kamera Aktif' : '🔴 Kamera Kapalı'}
      </div>
      
      {/* Hata mesajı */}
      {cameraError && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(255,0,0,0.8)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          textAlign: 'center'
        }}>
          <div>❌ Kamera Hatası</div>
          <div style={{ fontSize: '12px', marginTop: '10px' }}>
            {cameraError}
          </div>
          <div style={{ fontSize: '11px', marginTop: '10px', opacity: 0.8 }}>
            Kamera izni verildiğinden emin olun
          </div>
        </div>
      )}
      
      {/* Basit algılama bilgisi */}
      <div style={{
        position: 'absolute',
        bottom: 10,
        left: 10,
        background: 'rgba(0,0,0,0.8)',
        color: 'white',
        padding: '10px',
        borderRadius: '5px',
        maxWidth: '300px',
        fontSize: '12px'
      }}>
        <div><strong>📸 Basit Kamera Görüntüsü</strong></div>
        <div>• Nesne algılama: Simüle edilmiş</div>
        <div>• El takibi: Simüle edilmiş</div>
        <div style={{ marginTop: '5px', opacity: 0.7 }}>
          TensorFlow modelleri olmadan test modu
        </div>
      </div>
    </div>
  );
};

export default SimpleObjectDetection;
