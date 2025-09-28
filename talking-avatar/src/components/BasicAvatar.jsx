import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export function SimpleAvatar({ isAnimating, speechIntensity = 0.5, isListening, ...props }) {
  const group = useRef()

  useFrame((state) => {
    const time = state.clock.elapsedTime
    
    if (group.current) {
      if (isListening) {
        // Dinleme modu - mavi ışık ve hafif sallanma
        group.current.rotation.y = Math.sin(time * 2) * 0.1
        group.current.position.y = Math.sin(time * 3) * 0.05
      } else if (isAnimating) {
        // Konuşma modu - yeşil ışık ve daha hızlı hareket
        group.current.rotation.y = Math.sin(time * 4) * 0.2
        group.current.position.y = Math.sin(time * 6) * 0.1 * speechIntensity
        group.current.scale.setScalar(1 + Math.sin(time * 8) * 0.02 * speechIntensity)
      } else {
        // Boşta durma - çok hafif hareket
        group.current.rotation.y = Math.sin(time * 0.5) * 0.05
        group.current.position.y = Math.sin(time * 1) * 0.02
        group.current.scale.setScalar(1)
      }
    }
  })

  return (
    <group ref={group} {...props} dispose={null}>
      {/* Avatar ışık efektleri */}
      {isListening && (
        <pointLight position={[0, 1, 0]} intensity={0.8} color="#2196F3" distance={3} />
      )}
      {isAnimating && (
        <pointLight position={[0, 1, 0]} intensity={1} color="#4CAF50" distance={3} />
      )}
      
      {/* Basit küp avatar */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1, 1.5, 0.8]} />
        <meshStandardMaterial 
          color={isListening ? "#2196F3" : isAnimating ? "#4CAF50" : "#9E9E9E"} 
          emissive={isListening ? "#1976D2" : isAnimating ? "#388E3C" : "#000000"}
          emissiveIntensity={0.3}
        />
      </mesh>
      
      {/* Göz efektleri */}
      <mesh position={[-0.2, 0.2, 0.41]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial 
          color="#FFFFFF" 
          emissive={isAnimating ? "#4CAF50" : "#FFFFFF"}
          emissiveIntensity={0.5}
        />
      </mesh>
      <mesh position={[0.2, 0.2, 0.41]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial 
          color="#FFFFFF" 
          emissive={isAnimating ? "#4CAF50" : "#FFFFFF"}
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  )
}
