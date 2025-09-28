import React, { useRef, useEffect, useState } from 'react';
import Webcam from 'react-webcam';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import * as tf from '@tensorflow/tfjs';

const ObjectDetection = ({ onObjectDetected }) => {
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [model, setModel] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadModel = async () => {
      try {
        setIsLoading(true);
        // TensorFlow.js backend'ini başlat
        await tf.ready();
        
        // COCO-SSD modelini yükle
        const cocoModel = await cocoSsd.load();
        setModel(cocoModel);
        setIsLoading(false);
        console.log('Nesne algılama modeli yüklendi');
      } catch (error) {
        console.error('Model yükleme hatası:', error);
        setIsLoading(false);
      }
    };

    loadModel();
  }, []);

  useEffect(() => {
    let animationId;

    const detect = async () => {
      if (
        model &&
        webcamRef.current &&
        webcamRef.current.video.readyState === 4 &&
        canvasRef.current
      ) {
        const video = webcamRef.current.video;
        const videoWidth = 480;
        const videoHeight = 360;

        // Canvas boyutlarını ayarla
        webcamRef.current.video.width = videoWidth;
        webcamRef.current.video.height = videoHeight;
        canvasRef.current.width = videoWidth;
        canvasRef.current.height = videoHeight;

        // Nesne algılama
        const predictions = await model.detect(video);
        
        // Canvas'ı temizle
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return;
        
        ctx.clearRect(0, 0, videoWidth, videoHeight);

        // Algılanan nesneleri çiz
        const detectedObjects = [];
        predictions.forEach((prediction) => {
          const [x, y, width, height] = prediction.bbox;
          const score = prediction.score;
          const className = prediction.class;

          if (score > 0.5) { // Güven eşiği
            // Bounding box çiz
            ctx.strokeStyle = '#00FF00';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, width, height);

            // Label çiz
            ctx.fillStyle = '#00FF00';
            ctx.font = '16px Arial';
            ctx.fillText(
              `${className} (${Math.round(score * 100)}%)`,
              x,
              y > 20 ? y - 5 : y + 20
            );

            detectedObjects.push({
              class: className,
              score: score,
              bbox: prediction.bbox
            });
          }
        });

        // Ana komponente algılanan nesneleri bildir
        if (onObjectDetected) {
          onObjectDetected(detectedObjects);
        }
      }

      animationId = requestAnimationFrame(detect);
    };

    if (model && !isLoading) {
      detect();
    }

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [model, isLoading, onObjectDetected]);

  return (
    <div style={{ position: 'relative', width: '480px', height: '360px' }}>
      {isLoading && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(0,0,0,0.8)',
          color: 'white',
          padding: '20px',
          borderRadius: '10px',
          zIndex: 10
        }}>
          🤖 Nesne Algılama Modeli Yükleniyor...
        </div>
      )}
      
      <Webcam
        ref={webcamRef}
        style={{ 
          position: 'absolute', 
          width: '480px', 
          height: '360px',
          borderRadius: '10px'
        }}
        videoConstraints={{
          width: 480,
          height: 360,
          facingMode: 'user'
        }}
      />
      
      <canvas
        ref={canvasRef}
        style={{ 
          position: 'absolute', 
          width: '480px', 
          height: '360px',
          borderRadius: '10px'
        }}
      />
    </div>
  );
};

export default ObjectDetection;
