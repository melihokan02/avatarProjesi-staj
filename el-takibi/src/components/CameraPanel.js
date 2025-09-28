import React, { useState } from 'react';
import HandTracking from '../HandTracking';
import ObjectDetection from './ObjectDetection';

const CameraPanel = ({ onHandDetected, onObjectDetected }) => {
  const [activeCamera, setActiveCamera] = useState('both'); // 'hand', 'object', 'both'
  const [detectedObjects, setDetectedObjects] = useState([]);
  const [detectedHands, setDetectedHands] = useState([]);

  const handleObjectDetection = (objects) => {
    setDetectedObjects(objects);
    if (onObjectDetected) {
      onObjectDetected(objects);
    }
  };

  const handleHandDetection = (hands) => {
    setDetectedHands(hands);
    if (onHandDetected) {
      onHandDetected(hands);
    }
  };

  return (
    <div style={{
      width: '100%',
      height: '100%',
      background: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
      borderRadius: '20px',
      padding: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
      border: '2px solid rgba(255,255,255,0.1)'
    }}>
      {/* Panel Başlığı */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        color: 'white'
      }}>
        <h3 style={{ 
          margin: '0', 
          fontSize: '18px',
          textShadow: '0 0 10px rgba(255,255,255,0.5)'
        }}>
          📹 Kamera Sistemi
        </h3>
        
        {/* Kamera Seçici */}
        <div style={{ display: 'flex', gap: '5px' }}>
          {[
            { key: 'both', label: '👁️✋', title: 'Her İkisi' },
            { key: 'hand', label: '✋', title: 'El Takibi' },
            { key: 'object', label: '👁️', title: 'Nesne Algılama' }
          ].map(mode => (
            <button
              key={mode.key}
              onClick={() => setActiveCamera(mode.key)}
              title={mode.title}
              style={{
                background: activeCamera === mode.key ? 'rgba(52, 152, 219, 0.8)' : 'rgba(255,255,255,0.1)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.3)',
                borderRadius: '8px',
                padding: '8px 12px',
                cursor: 'pointer',
                fontSize: '14px',
                transition: 'all 0.3s ease'
              }}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Kamera Görünümü */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '15px',
        height: 'calc(100% - 80px)'
      }}>
        
        {/* Tek Kamera Modları */}
        {activeCamera === 'hand' && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%'
          }}>
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '15px',
              padding: '15px'
            }}>
              <HandTracking onHandDetected={handleHandDetection} />
            </div>
          </div>
        )}

        {activeCamera === 'object' && (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%'
          }}>
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '15px',
              padding: '15px'
            }}>
              <ObjectDetection onObjectDetected={handleObjectDetection} />
            </div>
          </div>
        )}

        {/* Çift Kamera Modu */}
        {activeCamera === 'both' && (
          <>
            <div style={{
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '15px',
              padding: '15px',
              flex: 1
            }}>
              <div style={{ 
                color: 'white', 
                fontSize: '14px', 
                marginBottom: '10px',
                textAlign: 'center'
              }}>
                ✋ El Takibi
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <HandTracking onHandDetected={handleHandDetection} />
              </div>
            </div>

            <div style={{
              background: 'rgba(0,0,0,0.3)',
              borderRadius: '15px',
              padding: '15px',
              flex: 1
            }}>
              <div style={{ 
                color: 'white', 
                fontSize: '14px', 
                marginBottom: '10px',
                textAlign: 'center'
              }}>
                👁️ Nesne Algılama
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <ObjectDetection onObjectDetected={handleObjectDetection} />
              </div>
            </div>
          </>
        )}

        {/* Algılama Bilgileri */}
        <div style={{
          background: 'rgba(0,0,0,0.4)',
          borderRadius: '10px',
          padding: '10px',
          color: 'white',
          fontSize: '12px',
          minHeight: '60px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <strong>👁️ Nesneler:</strong> {detectedObjects.length > 0 
                ? detectedObjects.map(obj => `${obj.class} (${Math.round(obj.score * 100)}%)`).join(', ')
                : 'Algılanmadı'
              }
            </div>
          </div>
          <div style={{ marginTop: '5px' }}>
            <strong>✋ Eller:</strong> {detectedHands.length > 0 
              ? `${detectedHands.length} el algılandı`
              : 'Algılanmadı'
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default CameraPanel;
