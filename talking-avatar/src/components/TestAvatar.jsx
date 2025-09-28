import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'

export function TestAvatar({ isAnimating, speechIntensity = 0.5, isListening, ...props }) {
  const meshRef = useRef()

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime
      
      // Temel animasyon
      if (isListening) {
        meshRef.current.rotation.y = Math.sin(time * 2) * 0.3
        meshRef.current.material.color.setHex(0x2196F3) // Mavi
        meshRef.current.material.emissive.setHex(0x1976D2)
        meshRef.current.material.emissiveIntensity = 0.5
      } else if (isAnimating) {
        meshRef.current.rotation.y = Math.sin(time * 4) * 0.5
        meshRef.current.position.y = Math.sin(time * 6) * 0.2
        meshRef.current.material.color.setHex(0x4CAF50) // Yeşil
        meshRef.current.material.emissive.setHex(0x388E3C)
        meshRef.current.material.emissiveIntensity = 0.7
      } else {
        meshRef.current.rotation.y = Math.sin(time * 0.5) * 0.1
        meshRef.current.position.y = 0
        meshRef.current.material.color.setHex(0xFF5722) // Turuncu - daha görünür
        meshRef.current.material.emissive.setHex(0xE64A19)
        meshRef.current.material.emissiveIntensity = 0.3
      }
    }
  })

  return (
    <group>
      {/* Ana avatar kutusu */}
      <mesh ref={meshRef} position={[0, 0, 0]} {...props}>
        <boxGeometry args={[1.2, 1.8, 1]} />
        <meshStandardMaterial 
          color="#FF5722" 
          emissive="#E64A19" 
          emissiveIntensity={0.3}
          roughness={0.5}
          metalness={0.2}
        />
      </mesh>
      
      {/* Göz efektleri */}
      <mesh position={[-0.3, 0.3, 0.51]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial 
          color="#FFFFFF" 
          emissive="#FFFFFF"
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0.3, 0.3, 0.51]}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshStandardMaterial 
          color="#FFFFFF" 
          emissive="#FFFFFF"
          emissiveIntensity={0.8}
        />
      </mesh>
      
      {/* Ağız */}
      <mesh position={[0, -0.2, 0.51]}>
        <boxGeometry args={[0.4, 0.1, 0.05]} />
        <meshStandardMaterial 
          color="#000000" 
        />
      </mesh>
    </group>
  )
}
