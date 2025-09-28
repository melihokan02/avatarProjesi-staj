import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition.js'
import { useConversation } from '../hooks/useConversation.js'
import { useSpeech } from '../hooks/useSpeech.js'

export function VoiceChat({ onListeningChange, onSpeakingChange }) {
  const [isVoiceChatMode, setIsVoiceChatMode] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)
  
  const {
    isListening,
    transcript,
    finalTranscript,
    error: speechError,
    isSupported: speechRecognitionSupported,
    confidence,
    startListening,
    stopListening,
    resetTranscript
  } = useSpeechRecognition()
  
  const {
    conversationHistory,
    isProcessing,
    processUserInput,
    clearHistory
  } = useConversation()
  
  const {
    isAnimating: isSpeaking,
    speak,
    stop: stopSpeaking,
    isSupported: speechSynthesisSupported
  } = useSpeech()

  // Dinleme durumunu parent'a bildir
  useEffect(() => {
    onListeningChange?.(isListening)
  }, [isListening, onListeningChange])

  // Konuşma durumunu parent'a bildir
  useEffect(() => {
    onSpeakingChange?.(isSpeaking)
  }, [isSpeaking, onSpeakingChange])

  // Final transcript geldiğinde işle
  useEffect(() => {
    if (finalTranscript && isVoiceChatMode) {
      handleUserSpeech(finalTranscript)
      resetTranscript()
    }
  }, [finalTranscript, isVoiceChatMode])

  // Ses seviyesi simülasyonu
  useEffect(() => {
    let interval
    if (isListening) {
      interval = setInterval(() => {
        setAudioLevel(Math.random() * 100)
      }, 100)
    } else {
      setAudioLevel(0)
    }
    
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isListening])

  const handleUserSpeech = async (userText) => {
    if (!userText.trim()) return
    
    console.log('User said:', userText)
    
    // Kullanıcı konuşmasını işle ve yanıt üret
    const response = await processUserInput(userText)
    
    if (response) {
      // Avatar'ın yanıtını sesli olarak söyle
      speak(response.text)
    }
  }

  const toggleVoiceChat = () => {
    if (isVoiceChatMode) {
      // Sesli sohbeti durdur
      stopListening()
      stopSpeaking()
      setIsVoiceChatMode(false)
    } else {
      // Sesli sohbeti başlat
      setIsVoiceChatMode(true)
      startListening()
    }
  }

  const toggleListening = () => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  if (!speechRecognitionSupported || !speechSynthesisSupported) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <h3 className="text-lg font-semibold text-red-800 mb-2">
          Desteklenmeyen Tarayıcı
        </h3>
        <p className="text-red-700 text-sm">
          Bu özellik için Web Speech API desteği gereklidir. 
          Lütfen Chrome, Firefox veya Safari kullanın.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Sesli Sohbet Kontrolü */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Sesli Sohbet
          </h3>
          <p className="text-sm text-gray-600">
            {isVoiceChatMode 
              ? 'Avatar ile sesli sohbet ediyorsunuz' 
              : 'Avatar ile sesli sohbet etmek için başlatın'
            }
          </p>
        </div>
        
        <Button
          onClick={toggleVoiceChat}
          className={`px-6 py-3 text-white font-semibold rounded-lg transition-all ${
            isVoiceChatMode
              ? 'bg-red-500 hover:bg-red-600'
              : 'bg-green-500 hover:bg-green-600'
          }`}
        >
          {isVoiceChatMode ? '🛑 Durdur' : '🎤 Başlat'}
        </Button>
      </div>

      {/* Durum Göstergeleri */}
      {isVoiceChatMode && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Dinleme Durumu */}
          <div className="p-3 bg-white border rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${
                isListening ? 'bg-green-500 animate-pulse' : 'bg-gray-300'
              }`}></div>
              <span className="text-sm font-medium">
                {isListening ? 'Dinliyor' : 'Bekliyor'}
              </span>
            </div>
            
            {isListening && (
              <div className="space-y-2">
                <div className="text-xs text-gray-600">Ses Seviyesi:</div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-green-500 h-2 rounded-full transition-all duration-100"
                    style={{ width: `${audioLevel}%` }}
                  ></div>
                </div>
              </div>
            )}
          </div>

          {/* Konuşma Durumu */}
          <div className="p-3 bg-white border rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${
                isSpeaking ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'
              }`}></div>
              <span className="text-sm font-medium">
                {isSpeaking ? 'Konuşuyor' : 'Sessiz'}
              </span>
            </div>
          </div>

          {/* İşleme Durumu */}
          <div className="p-3 bg-white border rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${
                isProcessing ? 'bg-yellow-500 animate-pulse' : 'bg-gray-300'
              }`}></div>
              <span className="text-sm font-medium">
                {isProcessing ? 'Düşünüyor' : 'Hazır'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Anlık Transcript */}
      {isVoiceChatMode && (transcript || finalTranscript) && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="text-sm text-blue-800 mb-1">Anlık Konuşma:</div>
          <div className="text-blue-900">
            {transcript && (
              <span className="opacity-70">{transcript}</span>
            )}
            {finalTranscript && (
              <span className="font-semibold">{finalTranscript}</span>
            )}
          </div>
          {confidence > 0 && (
            <div className="text-xs text-blue-600 mt-1">
              Güven: {Math.round(confidence * 100)}%
            </div>
          )}
        </div>
      )}

      {/* Sohbet Geçmişi */}
      {conversationHistory.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-md font-semibold text-gray-800">
              Sohbet Geçmişi
            </h4>
            <Button
              onClick={clearHistory}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              Temizle
            </Button>
          </div>
          
          <div className="max-h-60 overflow-y-auto space-y-2 p-3 bg-gray-50 rounded-lg border">
            {conversationHistory.map((message) => (
              <div
                key={message.id}
                className={`p-2 rounded-lg max-w-xs ${
                  message.isUser
                    ? 'bg-blue-500 text-white ml-auto'
                    : 'bg-white text-gray-800 mr-auto border'
                }`}
              >
                <div className="text-sm">{message.text}</div>
                <div className={`text-xs mt-1 ${
                  message.isUser ? 'text-blue-100' : 'text-gray-500'
                }`}>
                  {message.timestamp.toLocaleTimeString('tr-TR', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hata Mesajı */}
      {speechError && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <div className="text-sm text-red-800">
            Hata: {speechError}
          </div>
        </div>
      )}

      {/* Manuel Kontroller */}
      {isVoiceChatMode && (
        <div className="flex gap-2 justify-center">
          <Button
            onClick={toggleListening}
            variant="outline"
            size="sm"
            disabled={isSpeaking}
          >
            {isListening ? '⏸️ Dinlemeyi Durdur' : '🎤 Dinlemeye Başla'}
          </Button>
          
          <Button
            onClick={stopSpeaking}
            variant="outline"
            size="sm"
            disabled={!isSpeaking}
          >
            🔇 Konuşmayı Durdur
          </Button>
        </div>
      )}
    </div>
  )
}

