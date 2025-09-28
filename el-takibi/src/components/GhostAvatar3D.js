import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';

// Hayalet Avatar Bileşeni
function GhostAvatar({ isListening, isSpeaking }) {
  const meshRef = useRef();
  const eyesRef = useRef();
  const mouthRef = useRef();

  useFrame((state) => {
    if (meshRef.current) {
      // Yüzen hareket
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
      
      // Dinleme durumunda parıltı efekti
      if (isListening) {
        meshRef.current.material.emissive.setHex(0x00ff44);
        meshRef.current.material.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 8) * 0.2;
      } else if (isSpeaking) {
        meshRef.current.material.emissive.setHex(0x4488ff);
        meshRef.current.material.emissiveIntensity = 0.4 + Math.sin(state.clock.elapsedTime * 12) * 0.3;
      } else {
        meshRef.current.material.emissive.setHex(0x000000);
        meshRef.current.material.emissiveIntensity = 0;
      }
    }

    // Gözler animasyonu
    if (eyesRef.current) {
      eyesRef.current.children.forEach((eye, index) => {
        if (isListening || isSpeaking) {
          eye.scale.y = 0.3 + Math.sin(state.clock.elapsedTime * 6 + index) * 0.2;
        } else {
          eye.scale.y = 1;
        }
      });
    }

    // Ağız animasyonu
    if (mouthRef.current && isSpeaking) {
      mouthRef.current.scale.x = 1 + Math.sin(state.clock.elapsedTime * 15) * 0.3;
      mouthRef.current.scale.y = 1 + Math.sin(state.clock.elapsedTime * 12) * 0.2;
    } else if (mouthRef.current) {
      mouthRef.current.scale.x = 1;
      mouthRef.current.scale.y = 1;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Ana Gövde - Hayalet */}
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <sphereGeometry args={[1.2, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.75]} />
        <meshStandardMaterial 
          color="#f0f8ff" 
          transparent 
          opacity={0.85}
          emissive="#ffffff"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* Hayalet Kuyruğu */}
      <mesh position={[0, -0.8, 0]}>
        <coneGeometry args={[1, 1.5, 8]} />
        <meshStandardMaterial 
          color="#e6f3ff" 
          transparent 
          opacity={0.7}
          emissive="#ffffff"
          emissiveIntensity={0.05}
        />
      </mesh>

      {/* Gözler */}
      <group ref={eyesRef}>
        <mesh position={[-0.3, 0.3, 0.9]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial 
            color="#000000" 
            emissive={isListening ? "#00ff00" : isSpeaking ? "#0066ff" : "#000000"}
            emissiveIntensity={isListening || isSpeaking ? 0.5 : 0}
          />
        </mesh>
        <mesh position={[0.3, 0.3, 0.9]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial 
            color="#000000"
            emissive={isListening ? "#00ff00" : isSpeaking ? "#0066ff" : "#000000"}
            emissiveIntensity={isListening || isSpeaking ? 0.5 : 0}
          />
        </mesh>
      </group>

      {/* Ağız */}
      <mesh ref={mouthRef} position={[0, -0.1, 0.9]}>
        <torusGeometry args={[0.2, 0.08, 8, 16]} />
        <meshStandardMaterial 
          color="#333333"
          emissive={isSpeaking ? "#ff6666" : "#000000"}
          emissiveIntensity={isSpeaking ? 0.6 : 0}
        />
      </mesh>

      {/* Parıltı Efektleri */}
      {(isListening || isSpeaking) && (
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[1.8, 32, 32]} />
          <meshStandardMaterial 
            color={isListening ? "#00ff44" : "#4488ff"}
            transparent 
            opacity={0.1}
            emissive={isListening ? "#00ff44" : "#4488ff"}
            emissiveIntensity={0.2}
          />
        </mesh>
      )}
    </group>
  );
}

const GhostAvatar3D = ({ isListening, isSpeaking }) => {
  return (
    <div style={{
      width: '100%',
      height: '400px',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f1419 100%)',
      borderRadius: '20px',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
      border: '2px solid rgba(255,255,255,0.1)'
    }}>
      {/* Avatar Başlığı */}
      <div style={{
        position: 'absolute',
        top: '15px',
        left: '20px',
        right: '20px',
        zIndex: 10,
        color: 'white',
        textAlign: 'center'
      }}>
        <h3 style={{ 
          margin: '0', 
          fontSize: '18px',
          textShadow: '0 0 10px rgba(255,255,255,0.5)'
        }}>
          👻 AI Hayalet Asistan
        </h3>
      </div>
      
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [0, 0, 4], fov: 60 }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[5, 5, 5]} intensity={0.8} />
        <pointLight position={[-5, 0, 0]} intensity={0.3} color="#4488ff" />
        <pointLight position={[5, 0, 0]} intensity={0.3} color="#00ff44" />
        
        <GhostAvatar isListening={isListening} isSpeaking={isSpeaking} />
        
        <OrbitControls 
          enableZoom={false} 
          enablePan={false}
          autoRotate={!isListening && !isSpeaking}
          autoRotateSpeed={1}
        />
        <Environment preset="night" />
      </Canvas>
      
      {/* Durum Göstergesi */}
      <div style={{
        position: 'absolute',
        bottom: '15px',
        left: '20px',
        right: '20px',
        textAlign: 'center',
        color: 'white',
        fontSize: '14px',
        textShadow: '0 0 10px rgba(255,255,255,0.5)'
      }}>
        {isListening && (
          <div style={{ color: '#00ff44' }}>
            🎤 Dinliyorum...
          </div>
        )}
        {isSpeaking && (
          <div style={{ color: '#4488ff' }}>
            💬 Konuşuyorum...
          </div>
        )}
        {!isListening && !isSpeaking && (
          <div style={{ color: '#cccccc' }}>
            😊 Hazır ve bekliyor
          </div>
        )}
      </div>

      {/* Dekoratif Parıltılar */}
      <div style={{
        position: 'absolute',
        top: '0',
        left: '0',
        right: '0',
        bottom: '0',
        background: isListening 
          ? 'radial-gradient(circle at 50% 50%, rgba(0,255,68,0.1) 0%, transparent 70%)'
          : isSpeaking 
          ? 'radial-gradient(circle at 50% 50%, rgba(68,136,255,0.1) 0%, transparent 70%)'
          : 'transparent',
        borderRadius: '20px',
        pointerEvents: 'none'
      }} />
    </div>
  );
};

export default GhostAvatar3D;
