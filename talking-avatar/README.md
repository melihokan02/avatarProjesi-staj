# Konuşan Avatar - 3D Karakter

Bu proje, Three.js ve React kullanarak oluşturulmuş interaktif bir 3D konuşan avatar uygulamasıdır. Avatar, Web Speech API kullanarak metinleri sesli olarak okuyabilir ve konuşma sırasında gerçekçi animasyonlar yapar.

## Özellikler

### 🎭 3D Avatar
- Gerçekçi 3D karakter modeli (saç, gözler, burun, ağız detayları)
- Göz kırpma animasyonu
- Konuşma sırasında ağız hareketleri
- Nefes alma animasyonu
- Kafa ve vücut hareketleri

### 🗣️ Konuşma Özellikleri
- Web Speech API entegrasyonu
- Metin-to-speech dönüşümü
- Ses hızı ve ton ayarları
- Farklı ses seçenekleri
- Konuşma yoğunluğu göstergesi
- Duraklat/Devam et/Durdur kontrolleri

### 🎮 Kullanıcı Arayüzü
- Modern ve responsive tasarım
- Hızlı konuşma örnekleri
- Gelişmiş kontrol paneli
- 3D sahne kontrolü (döndürme, yakınlaştırma)
- Gerçek zamanlı animasyon göstergeleri

## Kurulum

### Gereksinimler
- Node.js (v18 veya üzeri)
- Modern web tarayıcısı (Chrome, Firefox, Safari, Edge)

### Adımlar

1. **Bağımlılıkları yükleyin:**
   ```bash
   cd talking-avatar
   pnpm install
   ```

2. **Geliştirme sunucusunu başlatın:**
   ```bash
   pnpm run dev
   ```

3. **Tarayıcıda açın:**
   - Otomatik olarak açılmazsa: http://localhost:5173

## Kullanım

### Temel Kullanım
1. Konuşma metni alanına istediğiniz metni yazın
2. "Konuştur" butonuna tıklayın
3. Avatar konuşmaya başlayacak ve animasyonlar yapacak

### Hızlı Örnekler
- **Selamlama**: "Merhaba! Ben sizin 3D avatarınızım."
- **Sohbet**: "Bugün hava çok güzel, değil mi?"
- **Yardım**: "Size nasıl yardımcı olabilirim?"

### Gelişmiş Ayarlar
- **Ses Seçimi**: Farklı sesler arasından seçim yapın
- **Hız**: 0.5x - 2.0x arası konuşma hızı
- **Ton**: 0.5 - 2.0 arası ses tonu
- **Kontroller**: Duraklat, devam et, durdur

### 3D Sahne Kontrolü
- **Döndürme**: Fare ile sürükleyin
- **Yakınlaştırma**: Fare tekerleği
- **Kaydırma**: Sağ tık + sürükleme

## Teknik Detaylar

### Kullanılan Teknolojiler
- **React 19**: Modern UI framework
- **Three.js**: 3D grafik kütüphanesi
- **@react-three/fiber**: React için Three.js entegrasyonu
- **@react-three/drei**: Three.js yardımcı bileşenleri
- **Tailwind CSS**: Utility-first CSS framework
- **Vite**: Hızlı build tool
- **Web Speech API**: Tarayıcı ses sentezi

### Proje Yapısı
```
talking-avatar/
├── src/
│   ├── components/
│   │   ├── ui/           # UI bileşenleri
│   │   └── Avatar3D.jsx  # 3D Avatar bileşeni
│   ├── hooks/
│   │   └── useSpeech.js  # Konuşma hook'u
│   ├── App.jsx           # Ana uygulama
│   └── main.jsx          # Giriş noktası
├── public/               # Statik dosyalar
└── package.json          # Proje yapılandırması
```

### Animasyon Sistemi
- **useFrame**: Three.js animasyon döngüsü
- **Göz Kırpma**: Rastgele zamanlama ile otomatik
- **Ağız Hareketleri**: Konuşma yoğunluğuna göre
- **Vücut Animasyonları**: Konuşma durumuna göre

## Tarayıcı Desteği

### Desteklenen Tarayıcılar
- ✅ Chrome 71+
- ✅ Firefox 62+
- ✅ Safari 14.1+
- ✅ Edge 79+

### Web Speech API Desteği
Web Speech API tüm tarayıcılarda desteklenmeyebilir. Desteklenmeyen tarayıcılarda uyarı mesajı gösterilir.

## Sorun Giderme

### Ses Çalışmıyor
1. Tarayıcınızın Web Speech API'yi desteklediğinden emin olun
2. Ses izinlerini kontrol edin
3. Tarayıcıyı yeniden başlatın
4. Farklı bir ses seçmeyi deneyin

### Animasyonlar Yavaş
1. Tarayıcı donanım hızlandırmasını etkinleştirin
2. Diğer sekmeleri kapatın
3. Grafik sürücülerinizi güncelleyin

### 3D Model Görünmüyor
1. WebGL desteğini kontrol edin
2. Tarayıcı konsolunda hata mesajlarını kontrol edin
3. Sayfayı yenileyin

## Geliştirme

### Yeni Özellik Ekleme
1. `src/components/` klasörüne yeni bileşenler ekleyin
2. `src/hooks/` klasörüne yeni hook'lar ekleyin
3. `Avatar3D.jsx` dosyasında animasyonları güncelleyin

### Build
```bash
pnpm run build
```

### Preview
```bash
pnpm run preview
```

## Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## İletişim

Sorularınız için GitHub Issues kullanabilirsiniz.

---

**Not**: Bu proje eğitim amaçlı oluşturulmuştur ve sürekli geliştirilmektedir.

