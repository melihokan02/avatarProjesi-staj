import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF, useAnimations } from '@react-three/drei'
import * as THREE from 'three'

export function Avatar3D({ isAnimating, speechIntensity = 0.5, isListening = false, modelPath = '/models/avatar.glb' }) {
  const groupRef = useRef()
  const [modelLoaded, setModelLoaded] = useState(false)
  const [useSimpleAvatar, setUseSimpleAvatar] = useState(false)
  
  // Model yükleme denemesi
  let scene, animations, actions, mixer
  
  try {
    const { scene: gltfScene, animations: gltfAnimations } = useGLTF(modelPath)
    scene = gltfScene
    animations = gltfAnimations
    
    const { actions: gltfActions, mixer: gltfMixer } = useAnimations(animations, groupRef)
    actions = gltfActions
    mixer = gltfMixer
    
    useEffect(() => {
      setModelLoaded(true)
      console.log('GLB model başarıyla yüklendi')
    }, [])
    
  } catch (error) {
    console.warn('GLB model yüklenemedi, basit avatar kullanılıyor:', error)
    setUseSimpleAvatar(true)
  }

  // Animasyon durumu
  const animationTime = useRef(0)

  useFrame((state, delta) => {
    if (!groupRef.current) return
    
    animationTime.current += delta
    
    // Mixer'ı güncelle (GLB model varsa)
    if (mixer && !useSimpleAvatar) {
      mixer.update(delta)
    }
    
    // Genel animasyonlar
    if (isListening) {
      // Dinleme animasyonu - hafif sallanma
      groupRef.current.rotation.y = Math.sin(animationTime.current * 2) * 0.02
      groupRef.current.position.y = Math.sin(animationTime.current * 3) * 0.01
      groupRef.current.scale.setScalar(1 + Math.sin(animationTime.current * 4) * 0.005)
    } else if (isAnimating) {
      // Konuşma animasyonu - daha dinamik hareket
      groupRef.current.rotation.y = Math.sin(animationTime.current * 1.5) * 0.05
      groupRef.current.position.y = Math.abs(Math.sin(animationTime.current * 2)) * 0.02
      groupRef.current.scale.setScalar(1 + speechIntensity * 0.01)
    } else {
      // İdle animasyonu - çok hafif hareket
      groupRef.current.rotation.y = Math.sin(animationTime.current * 0.5) * 0.01
      groupRef.current.position.y = Math.sin(animationTime.current * 1) * 0.005
      groupRef.current.scale.setScalar(1)
    }
  })

  // GLB animasyonlarını ayarla
  useEffect(() => {
    if (actions && Object.keys(actions).length > 0) {
      const actionNames = Object.keys(actions)
      console.log('Mevcut animasyonlar:', actionNames)
      
      // İlk animasyonu başlat
      if (actionNames[0]) {
        actions[actionNames[0]].play()
      }
    }
  }, [actions])

  // Basit avatar (GLB yüklenemezse)
  const SimpleAvatar = () => (
    <group>
      {/* Baş */}
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial color="#ffdbac" />
      </mesh>
      
      {/* Gözler */}
      <mesh position={[-0.1, 1.6, 0.25]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      <mesh position={[0.1, 1.6, 0.25]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial color="#000" />
      </mesh>
      
      {/* Ağız */}
      <mesh position={[0, 1.45, 0.25]} scale={[0.8, isAnimating ? 1.2 : 0.8, 1]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="#ff6b6b" />
      </mesh>
      
      {/* Vücut */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.4, 0.3, 1.5, 8]} />
        <meshStandardMaterial color="#4ecdc4" />
      </mesh>
      
      {/* Kollar */}
      <mesh position={[-0.6, 0.8, 0]} rotation={[0, 0, isAnimating ? 0.3 : 0.1]}>
        <cylinderGeometry args={[0.1, 0.08, 0.8, 8]} />
        <meshStandardMaterial color="#ffdbac" />
      </mesh>
      <mesh position={[0.6, 0.8, 0]} rotation={[0, 0, isAnimating ? -0.3 : -0.1]}>
        <cylinderGeometry args={[0.1, 0.08, 0.8, 8]} />
        <meshStandardMaterial color="#ffdbac" />
      </mesh>
    </group>
  )

  return (
    <group ref={groupRef} position={[0, -0.5, 0]} scale={[1, 1, 1]}>
      {useSimpleAvatar || !modelLoaded ? (
        <SimpleAvatar />
      ) : (
        scene && <primitive object={scene.clone()} />
      )}
      
      {/* Durum gösterge ışığı */}
      <pointLight 
        position={[0, 2, 0]} 
        intensity={isListening ? 0.5 : isAnimating ? 0.3 : 0.1}
        color={isListening ? "#2196F3" : isAnimating ? "#4CAF50" : "#FFC107"}
      />
    </group>
  )
}

// GLB modelini önceden yükle
useGLTF.preload('/models/avatar.glb')
