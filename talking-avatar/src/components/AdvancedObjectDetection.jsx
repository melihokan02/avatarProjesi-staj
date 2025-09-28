import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import * as tf from '@tensorflow/tfjs';
import * as handpose from '@tensorflow-models/handpose';
import * as cocossd from '@tensorflow-models/coco-ssd';

const AdvancedObjectDetection = ({ onObjectDetected, onHandDetected, onStatusChange }) => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [objectModel, setObjectModel] = useState(null);
  const [handModel, setHandModel] = useState(null);
  const [customModel, setCustomModel] = useState(null);
  const [detectedObjects, setDetectedObjects] = useState([]);
  const [detectedHands, setDetectedHands] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 🔗 Parmak bağlantı noktaları
  const fingerConnections = [
    [0, 1], [1, 2], [2, 3], [3, 4],       // Baş parmak
    [0, 5], [5, 6], [6, 7], [7, 8],       // İşaret parmağı
    [0, 9], [9, 10], [10, 11], [11, 12],  // Orta parmak
    [0, 13], [13, 14], [14, 15], [15, 16],// Yüzük parmağı
    [0, 17], [17, 18], [18, 19], [19, 20] // Serçe parmak
  ];

  useEffect(() => {
    const loadModels = async () => {
      try {
        setIsLoading(true);
        onStatusChange?.('🔄 TensorFlow.js başlatılıyor...');

        // TensorFlow.js'i hazırla
        await tf.ready();
        console.log('✅ TensorFlow.js hazır');
        onStatusChange?.('✅ TensorFlow.js hazır');

        // COCO-SSD nesne algılama modelini yükle
        onStatusChange?.('📦 COCO-SSD modeli indiriliyor...');
        try {
          const cocoModel = await cocossd.load({
            base: 'mobilenet_v2' // Daha hızlı model
          });
          setObjectModel(cocoModel);
          console.log('✅ COCO-SSD modeli yüklendi');
          onStatusChange?.('✅ Nesne algılama hazır');
        } catch (error) {
          console.error('❌ COCO-SSD yüklenemedi:', error);
          onStatusChange?.('⚠️ Nesne algılama yüklenemedi');
        }

        // Handpose el takibi modelini yükle
        onStatusChange?.('🖐️ Handpose modeli indiriliyor...');
        try {
          const handposeModel = await handpose.load();
          setHandModel(handposeModel);
          console.log('✅ Handpose modeli yüklendi');
          onStatusChange?.('✅ El takibi hazır');
        } catch (error) {
          console.error('❌ Handpose yüklenemedi:', error);
          onStatusChange?.('⚠️ El takibi yüklenemedi');
        }

        setIsLoading(false);
        onStatusChange?.('🎯 Algılama başlıyor...');

      } catch (error) {
        console.error('❌ Model yüklenirken hata:', error);
        setIsLoading(false);
        onStatusChange?.('❌ Model hatası: ' + error.message);
      }
    };

    loadModels();
  }, [onStatusChange]);

  useEffect(() => {
    // En az bir model yüklenmişse algılamaya başla
    if (!objectModel && !handModel) return;

    console.log('🎯 Algılama döngüsü başlatılıyor...');
    onStatusChange?.('🎯 Nesne algılama aktif');

    const detectAll = async () => {
      try {
        if (
          webcamRef.current &&
          webcamRef.current.video &&
          webcamRef.current.video.readyState === 4
        ) {
          const video = webcamRef.current.video;
          const videoWidth = video.videoWidth;
          const videoHeight = video.videoHeight;

          if (videoWidth === 0 || videoHeight === 0) return;

          // Canvas boyutlarını ayarla
          if (canvasRef.current) {
            canvasRef.current.width = videoWidth;
            canvasRef.current.height = videoHeight;
          }

          let objectPredictions = [];
          let handPredictions = [];

          // Nesne tespiti (eğer model yüklenmişse)
          if (objectModel) {
            try {
              objectPredictions = await objectModel.detect(video);
              setDetectedObjects(objectPredictions || []);
              
              if (objectPredictions && objectPredictions.length > 0) {
                console.log('🎯 Nesne algılandı:', objectPredictions);
              }
            } catch (error) {
              console.error('❌ Nesne algılama hatası:', error);
            }
          }

          // El tespiti (eğer model yüklenmişse)
          if (handModel) {
            try {
              handPredictions = await handModel.estimateHands(video);
              setDetectedHands(handPredictions || []);
              
              if (handPredictions && handPredictions.length > 0) {
                console.log('🖐️ El algılandı:', handPredictions.length, 'adet');
              }
            } catch (error) {
              console.error('❌ El algılama hatası:', error);
            }
          }

          // Canvas'a çiz
          if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
              drawDetections(objectPredictions || [], handPredictions || [], ctx);
            }
          }

          // Parent bileşenlere bildir
          if (objectPredictions && objectPredictions.length > 0 && onObjectDetected) {
            onObjectDetected(objectPredictions);
          }
          if (handPredictions && handPredictions.length > 0 && onHandDetected) {
            onHandDetected(handPredictions);
          }

        }
      } catch (error) {
        console.error('❌ Algılama hatası:', error);
      }
    };

    const interval = setInterval(detectAll, 1000); // 1 saniyede bir algıla (performans için)
    return () => {
      clearInterval(interval);
      console.log('🛑 Algılama döngüsü durduruldu');
    };
  }, [objectModel, handModel, onObjectDetected, onHandDetected]);

  const drawDetections = (objects, hands, ctx) => {
    if (!ctx || !objects || !hands) return;
    
    try {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      
      // Nesne algılamalarını çiz
      objects.forEach(prediction => {
        if (!prediction.bbox) return;
        
        const [x, y, width, height] = prediction.bbox;
        
        // Bounding box
        ctx.strokeStyle = '#00FF00';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, width, height);
        
        // Label
        ctx.fillStyle = '#00FF00';
        ctx.font = 'bold 16px Arial';
        const confidence = prediction.score ? Math.round(prediction.score * 100) : 0;
        const label = `${prediction.class || 'Nesne'} (${confidence}%)`;
        ctx.fillText(label, x, y > 20 ? y - 5 : y + 20);
      });

      // El algılamalarını çiz
      hands.forEach(hand => {
        if (!hand.landmarks) return;
        
        const landmarks = hand.landmarks;

        // El noktalarını çiz
        landmarks.forEach(([x, y]) => {
          if (typeof x === 'number' && typeof y === 'number') {
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, 2 * Math.PI);
            ctx.fillStyle = '#FF0000';
            ctx.fill();
          }
        });

        // Parmak bağlantılarını çiz
        fingerConnections.forEach(([start, end]) => {
          if (landmarks[start] && landmarks[end]) {
            const [x1, y1] = landmarks[start];
            const [x2, y2] = landmarks[end];
            if (typeof x1 === 'number' && typeof y1 === 'number' && 
                typeof x2 === 'number' && typeof y2 === 'number') {
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(x2, y2);
              ctx.strokeStyle = '#0000FF';
              ctx.lineWidth = 2;
              ctx.stroke();
            }
          }
        });
      });
    } catch (error) {
      console.error('Çizim hatası:', error);
    }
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
        onUserMedia={(stream) => {
          console.log('Kamera erişimi başarılı', stream);
          onStatusChange?.('✅ Kamera aktif - Algılama başlıyor');
        }}
        onUserMediaError={(error) => {
          console.error('Kamera hatası:', error);
          onStatusChange?.('❌ Kamera hatası: ' + error.message);
        }}
        mirrored={true}
      />
      
      {/* Algılama Canvas'ı */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        }}
      />
      
      {/* Yükleme göstergesi */}
      {isLoading && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.9)',
          color: 'white',
          padding: '30px',
          borderRadius: '15px',
          textAlign: 'center',
          border: '2px solid #4CAF50'
        }}>
          <div style={{ fontSize: '24px', marginBottom: '15px' }}>🤖 AI Modelleri Yükleniyor...</div>
          <div style={{ fontSize: '14px', marginBottom: '10px', opacity: 0.8 }}>
            TensorFlow.js • COCO-SSD • Handpose
          </div>
          <div style={{ 
            width: '200px', 
            height: '4px', 
            background: '#333', 
            borderRadius: '2px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: '100%',
              height: '100%',
              background: 'linear-gradient(90deg, #4CAF50, #2196F3)',
              animation: 'loading 2s infinite'
            }}></div>
          </div>
          <style>{`
            @keyframes loading {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(100%); }
            }
          `}</style>
        </div>
      )}
      
      {/* Algılama bilgileri */}
      <div style={{
        position: 'absolute',
        bottom: 10,
        left: 10,
        background: 'rgba(0,0,0,0.9)',
        color: 'white',
        padding: '15px',
        borderRadius: '10px',
        maxWidth: '350px',
        fontSize: '12px',
        border: '1px solid #4CAF50'
      }}>
        <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
          🎯 Gerçek Zamanlı AI Algılama
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <strong>📦 Algılanan Nesneler ({detectedObjects.length}):</strong>
        </div>
        {detectedObjects.length > 0 ? (
          detectedObjects.slice(0, 5).map((obj, index) => (
            <div key={index} style={{ marginLeft: '10px', marginBottom: '2px' }}>
              • <span style={{ color: '#4CAF50' }}>{obj.class}</span> 
              <span style={{ color: '#2196F3' }}> ({Math.round(obj.score * 100)}%)</span>
            </div>
          ))
        ) : (
          <div style={{ marginLeft: '10px', opacity: 0.6 }}>Henüz nesne algılanmadı</div>
        )}
        
        {detectedHands.length > 0 && (
          <>
            <div style={{ marginTop: '10px', marginBottom: '5px' }}>
              <strong>🖐️ Algılanan Eller: {detectedHands.length}</strong>
            </div>
            {detectedHands.map((hand, index) => (
              <div key={index} style={{ marginLeft: '10px' }}>
                • <span style={{ color: '#FF9800' }}>El {index + 1}</span>: 
                <span style={{ color: '#E91E63' }}> {hand.landmarks?.length || 0} nokta</span>
              </div>
            ))}
          </>
        )}
        
        <div style={{ marginTop: '10px', fontSize: '10px', opacity: 0.7 }}>
          🔄 1 saniyede bir güncelleniyor
        </div>
      </div>
      
      {/* Durum bilgisi */}
      <div style={{
        position: 'absolute',
        top: 10,
        right: 10,
        background: 'rgba(0,0,0,0.8)',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '8px',
        fontSize: '12px',
        border: '1px solid #4CAF50'
      }}>
        {objectModel && handModel ? '🟢 Tam AI Algılama' : 
         objectModel ? '🟡 Sadece Nesne Algılama' :
         handModel ? '🟡 Sadece El Takibi' : '🔴 Modeller Yükleniyor'}
      </div>
    </div>
  );
};

export default AdvancedObjectDetection;
