import { useState, useCallback } from 'react'

export function useConversation() {
  const [conversationHistory, setConversationHistory] = useState([])
  const [isProcessing, setIsProcessing] = useState(false)

  // Basit yanıt sistemi - gerçek bir AI entegrasyonu yerine
  const generateResponse = useCallback((userInput) => {
    const input = userInput.toLowerCase().trim()
    
    // Selamlama yanıtları
    if (input.includes('merhaba') || input.includes('selam') || input.includes('hey')) {
      const greetings = [
        'Merhaba! Size nasıl yardımcı olabilirim?',
        'Selam! Bugün nasılsınız?',
        'Merhaba! Benimle konuştuğunuz için teşekkürler.',
        'Hey! Size nasıl yardım edebilirim?'
      ]
      return greetings[Math.floor(Math.random() * greetings.length)]
    }
    
    // Hal hatır sorma
    if (input.includes('nasılsın') || input.includes('nasıl gidiyor') || input.includes('ne haber')) {
      const responses = [
        'Ben iyiyim, teşekkür ederim! Siz nasılsınız?',
        'Harika gidiyorum! Sizinle konuşmak güzel.',
        'İyiyim, sizinle sohbet etmek keyifli.',
        'Çok iyiyim! Bugün nasıl geçiyor?'
      ]
      return responses[Math.floor(Math.random() * responses.length)]
    }
    
    // İsim sorma
    if (input.includes('adın ne') || input.includes('kim sin') || input.includes('sen kimsin')) {
      return 'Ben sizin 3D avatarınızım! Benimle konuşabilir, sorular sorabilirsiniz.'
    }
    
    // Hava durumu
    if (input.includes('hava') || input.includes('weather')) {
      const weatherResponses = [
        'Hava durumu hakkında gerçek zamanlı bilgim yok, ama umarım güzel bir gün geçiriyorsunuzdur!',
        'Dışarıya bakarak hava durumunu kontrol edebilirsiniz. Ben burada sizinle sohbet etmeyi tercih ediyorum!',
        'Hava nasıl olursa olsun, sizinle konuşmak her zaman güzel!'
      ]
      return weatherResponses[Math.floor(Math.random() * weatherResponses.length)]
    }
    
    // Yardım isteme
    if (input.includes('yardım') || input.includes('help') || input.includes('nasıl')) {
      return 'Size yardım etmekten mutluluk duyarım! Benimle sohbet edebilir, sorular sorabilir, fikirlerinizi paylaşabilirsiniz.'
    }
    
    // Teşekkür
    if (input.includes('teşekkür') || input.includes('sağol') || input.includes('thanks')) {
      const thankResponses = [
        'Rica ederim! Her zaman buradayım.',
        'Bir şey değil! Yardımcı olabildiysem ne mutlu bana.',
        'Teşekkür ederim ben de! Sizinle konuşmak keyifli.',
        'Her zaman! Başka bir şey için yardıma ihtiyacınız olursa söyleyin.'
      ]
      return thankResponses[Math.floor(Math.random() * thankResponses.length)]
    }
    
    // Veda
    if (input.includes('görüşürüz') || input.includes('bay') || input.includes('hoşça kal')) {
      const farewellResponses = [
        'Görüşürüz! İyi günler dilerim.',
        'Hoşça kalın! Tekrar konuşmak için sabırsızlanıyorum.',
        'Bay bay! Güzel bir gün geçirin.',
        'Görüşmek üzere! Her zaman buradayım.'
      ]
      return farewellResponses[Math.floor(Math.random() * farewellResponses.length)]
    }
    
    // Zaman sorma
    if (input.includes('saat kaç') || input.includes('zaman') || input.includes('time')) {
      const now = new Date()
      const timeString = now.toLocaleTimeString('tr-TR')
      return `Şu an saat ${timeString}. Zamanın nasıl geçtiğini fark etmiyorum bile!`
    }
    
    // Genel sorular
    if (input.includes('ne yapıyorsun') || input.includes('what are you doing')) {
      const activityResponses = [
        'Sizinle konuşuyorum! Bu benim en sevdiğim aktivite.',
        'Burada duruyorum ve sizinle sohbet etmeyi bekliyorum.',
        'Düşünüyorum... Aslında sizinle konuşmayı düşünüyorum!',
        'Animasyonlarımı yapıyorum ve sizinle sohbet ediyorum.'
      ]
      return activityResponses[Math.floor(Math.random() * activityResponses.length)]
    }
    
    // Varsayılan yanıtlar
    const defaultResponses = [
      'İlginç bir konu! Bu konuda daha fazla ne düşünüyorsunuz?',
      'Anlıyorum. Bana daha fazla anlatır mısınız?',
      'Bu konuda ne hissediyorsunuz?',
      'Çok ilginç! Başka neler düşünüyorsunuz?',
      'Haklısınız. Bu konuda başka fikirleriniz var mı?',
      'Bunu daha önce hiç düşünmemiştim. Çok ilginç bir bakış açısı!',
      'Sizinle aynı fikirde olabilirim. Daha detayına inelim mi?'
    ]
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)]
  }, [])

  const addMessage = useCallback((message, isUser = false) => {
    const newMessage = {
      id: Date.now(),
      text: message,
      isUser,
      timestamp: new Date()
    }
    
    setConversationHistory(prev => [...prev, newMessage])
    return newMessage
  }, [])

  const processUserInput = useCallback(async (userInput) => {
    if (!userInput.trim()) return null
    
    setIsProcessing(true)
    
    // Kullanıcı mesajını ekle
    addMessage(userInput, true)
    
    // Kısa bir gecikme (düşünüyor gibi)
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 1000))
    
    // Yanıt üret
    const response = generateResponse(userInput)
    
    // Avatar yanıtını ekle
    const responseMessage = addMessage(response, false)
    
    setIsProcessing(false)
    
    return responseMessage
  }, [addMessage, generateResponse])

  const clearHistory = useCallback(() => {
    setConversationHistory([])
  }, [])

  return {
    conversationHistory,
    isProcessing,
    addMessage,
    processUserInput,
    clearHistory
  }
}

