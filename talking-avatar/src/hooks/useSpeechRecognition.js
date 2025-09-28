import { useState, useEffect, useRef, useCallback } from 'react'

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [finalTranscript, setFinalTranscript] = useState('')
  const [error, setError] = useState(null)
  const [isSupported, setIsSupported] = useState(false)
  const [confidence, setConfidence] = useState(0)
  
  const recognitionRef = useRef(null)
  const timeoutRef = useRef(null)

  // Tarayıcı desteğini kontrol et
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    setIsSupported(!!SpeechRecognition)
    
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition()
      
      // Ayarlar
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = 'tr-TR' // Türkçe
      recognitionRef.current.maxAlternatives = 1
      
      // Event listeners
      recognitionRef.current.onstart = () => {
        console.log('Speech recognition started')
        setIsListening(true)
        setError(null)
      }
      
      recognitionRef.current.onend = () => {
        console.log('Speech recognition ended')
        setIsListening(false)
      }
      
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setError(event.error)
        setIsListening(false)
        
        // Bazı hataları otomatik olarak yeniden başlat
        if (event.error === 'no-speech' || event.error === 'audio-capture') {
          setTimeout(() => {
            if (recognitionRef.current && !isListening) {
              startListening()
            }
          }, 1000)
        }
      }
      
      recognitionRef.current.onresult = (event) => {
        let interimTranscript = ''
        let finalTranscriptText = ''
        let maxConfidence = 0
        
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          const transcriptText = result[0].transcript
          
          if (result.isFinal) {
            finalTranscriptText += transcriptText
            maxConfidence = Math.max(maxConfidence, result[0].confidence || 0)
          } else {
            interimTranscript += transcriptText
          }
        }
        
        setTranscript(interimTranscript)
        setConfidence(maxConfidence)
        
        if (finalTranscriptText) {
          setFinalTranscript(prev => prev + finalTranscriptText)
          console.log('Final transcript:', finalTranscriptText)
          
          // Sessizlik timeout'unu sıfırla
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
          }
          
          // 3 saniye sessizlik sonrası dinlemeyi durdur
          timeoutRef.current = setTimeout(() => {
            stopListening()
          }, 3000)
        }
      }
    }
    
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const startListening = useCallback(() => {
    if (!isSupported) {
      setError('Speech recognition not supported')
      return
    }
    
    if (!recognitionRef.current) {
      setError('Speech recognition not initialized')
      return
    }
    
    try {
      setTranscript('')
      setFinalTranscript('')
      setError(null)
      recognitionRef.current.start()
    } catch (error) {
      console.error('Error starting speech recognition:', error)
      setError(error.message)
    }
  }, [isSupported])

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop()
    }
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
  }, [isListening])

  const resetTranscript = useCallback(() => {
    setTranscript('')
    setFinalTranscript('')
    setConfidence(0)
  }, [])

  // Cleanup
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return {
    isListening,
    transcript,
    finalTranscript,
    error,
    isSupported,
    confidence,
    startListening,
    stopListening,
    resetTranscript
  }
}

