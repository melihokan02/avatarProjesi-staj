import React, { Suspense, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';

// Simple 3D Avatar Component
function SimpleAvatar({ isListening, isSpeaking }) {
  const meshRef = useRef();

  // Avatar animasyonları
  React.useEffect(() => {
    if (meshRef.current) {
      // Dinleme durumunda yeşil, konuşma durumunda mavi, normal durumda gri
      const color = isListening ? 0x00ff00 : isSpeaking ? 0x0099ff : 0x666666;
      meshRef.current.material.color.setHex(color);
      
      // Konuşma durumunda hafif titreşim
      if (isSpeaking) {
        const scale = 1 + Math.sin(Date.now() * 0.01) * 0.05;
        meshRef.current.scale.set(scale, scale, scale);
      } else {
        meshRef.current.scale.set(1, 1, 1);
      }
    }
  }, [isListening, isSpeaking]);

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      {/* Kafa */}
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial color="#666666" />
      
      {/* Gözler */}
      <mesh position={[-0.3, 0.2, 0.8]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      <mesh position={[0.3, 0.2, 0.8]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      
      {/* Ağız */}
      <mesh position={[0, -0.3, 0.8]} scale={[0.6, 0.2, 0.1]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshStandardMaterial color={isSpeaking ? "#ff6666" : "#333333"} />
      </mesh>
    </mesh>
  );
}

const Avatar3D = ({ isListening, isSpeaking }) => {
  return (
    <div style={{
      width: '300px',
      height: '300px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      borderRadius: '15px',
      margin: '10px',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
    }}>
      <div style={{
        padding: '10px',
        color: 'white',
        textAlign: 'center'
      }}>
        <h3 style={{ margin: '0 0 10px 0' }}>🤖 AI Asistan</h3>
      </div>
      
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        style={{ height: '250px' }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 10, 5]} intensity={1} />
          <SimpleAvatar isListening={isListening} isSpeaking={isSpeaking} />
          <OrbitControls enableZoom={false} enablePan={false} />
          <Environment preset="sunset" />
        </Suspense>
      </Canvas>
      
      {/* Durum göstergesi */}
      <div style={{
        textAlign: 'center',
        color: 'white',
        fontSize: '12px',
        marginTop: '10px'
      }}>
        {isListening && '🎤 Dinliyor...'}
        {isSpeaking && '🔊 Konuşuyor...'}
        {!isListening && !isSpeaking && '😊 Hazır'}
      </div>
    </div>
  );
};

export default Avatar3D;
