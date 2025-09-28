import { useState, useEffect, useRef, useCallback } from 'react'

export function useSpeech() {
  const [isAnimating, setIsAnimating] = useState(false)
  const [speechIntensity, setSpeechIntensity] = useState(0)
  const [voices, setVoices] = useState([])
  const [selectedVoice, setSelectedVoice] = useState(0)
  const [speechRate, setSpeechRate] = useState(1)
  const [speechPitch, setSpeechPitch] = useState(1)
  const [isPaused, setIsPaused] = useState(false)
  
  const utteranceRef = useRef(null)
  const intensityIntervalRef = useRef(null)

  // Mevcut sesleri yükle
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices()
      console.log('Available voices:', availableVoices.length)
      setVoices(availableVoices)
      
      // Türkçe ses varsa onu seç, yoksa ilk sesi seç
      const turkishVoiceIndex = availableVoices.findIndex(voice => 
        voice.lang.includes('tr') || voice.name.toLowerCase().includes('turkish')
      )
      
      if (turkishVoiceIndex !== -1) {
        setSelectedVoice(turkishVoiceIndex)
      } else if (availableVoices.length > 0) {
        setSelectedVoice(0)
      }
    }

    // Sesler hemen yüklenebilir veya biraz sonra yüklenebilir
    loadVoices()
    
    // Sesler yüklendiğinde tekrar kontrol et
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices
    }
    
    // Alternatif olarak bir süre sonra tekrar kontrol et
    const timer = setTimeout(loadVoices, 1000)
    
    return () => {
      clearTimeout(timer)
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = null
      }
    }
  }, [])

  // Konuşma yoğunluğunu simüle et
  const simulateIntensity = useCallback(() => {
    if (intensityIntervalRef.current) {
      clearInterval(intensityIntervalRef.current)
    }
    
    intensityIntervalRef.current = setInterval(() => {
      if (speechSynthesis.speaking && !speechSynthesis.paused) {
        // Rastgele ama gerçekçi konuşma yoğunluğu
        const baseIntensity = 0.3
        const variation = Math.sin(Date.now() * 0.01) * 0.3 + Math.random() * 0.4
        const intensity = Math.max(0, Math.min(1, baseIntensity + variation))
        setSpeechIntensity(intensity)
      } else {
        setSpeechIntensity(0)
      }
    }, 100)
  }, [])

  const speak = useCallback((text) => {
    if (!text.trim()) return

    // Önceki konuşmayı durdur
    speechSynthesis.cancel()
    
    setIsAnimating(true)
    setIsPaused(false)
    
    utteranceRef.current = new SpeechSynthesisUtterance(text)
    
    // Ses ayarları
    if (voices[selectedVoice]) {
      utteranceRef.current.voice = voices[selectedVoice]
    }
    
    utteranceRef.current.rate = speechRate
    utteranceRef.current.pitch = speechPitch
    utteranceRef.current.volume = 1
    
    // Event listeners
    utteranceRef.current.onstart = () => {
      console.log('Speech started')
      setIsAnimating(true)
      simulateIntensity()
    }
    
    utteranceRef.current.onend = () => {
      console.log('Speech ended')
      setIsAnimating(false)
      setSpeechIntensity(0)
      setIsPaused(false)
      if (intensityIntervalRef.current) {
        clearInterval(intensityIntervalRef.current)
      }
    }
    
    utteranceRef.current.onerror = (event) => {
      console.error('Speech error:', event.error)
      setIsAnimating(false)
      setSpeechIntensity(0)
      setIsPaused(false)
      if (intensityIntervalRef.current) {
        clearInterval(intensityIntervalRef.current)
      }
    }
    
    utteranceRef.current.onpause = () => {
      console.log('Speech paused')
      setIsPaused(true)
      setSpeechIntensity(0)
    }
    
    utteranceRef.current.onresume = () => {
      console.log('Speech resumed')
      setIsPaused(false)
      simulateIntensity()
    }
    
    // Konuşmayı başlat
    try {
      speechSynthesis.speak(utteranceRef.current)
    } catch (error) {
      console.error('Error starting speech:', error)
      setIsAnimating(false)
      setSpeechIntensity(0)
    }
  }, [voices, selectedVoice, speechRate, speechPitch, simulateIntensity])

  const pause = useCallback(() => {
    if (speechSynthesis.speaking && !speechSynthesis.paused) {
      speechSynthesis.pause()
    } else if (speechSynthesis.paused) {
      speechSynthesis.resume()
    }
  }, [])

  const stop = useCallback(() => {
    speechSynthesis.cancel()
    setIsAnimating(false)
    setSpeechIntensity(0)
    setIsPaused(false)
    
    if (intensityIntervalRef.current) {
      clearInterval(intensityIntervalRef.current)
    }
  }, [])

  // Cleanup
  useEffect(() => {
    return () => {
      speechSynthesis.cancel()
      if (intensityIntervalRef.current) {
        clearInterval(intensityIntervalRef.current)
      }
    }
  }, [])

  return {
    isAnimating,
    speechIntensity,
    voices,
    selectedVoice,
    setSelectedVoice,
    speechRate,
    setSpeechRate,
    speechPitch,
    setSpeechPitch,
    isPaused,
    speak,
    pause,
    stop,
    isSupported: 'speechSynthesis' in window
  }
}

