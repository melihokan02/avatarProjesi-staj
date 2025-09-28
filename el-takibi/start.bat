@echo off
echo 🤖 AI Güvenlik Asistanı - Entegre Sistem Başlatılıyor...
echo.

echo 📝 1. Ollama sunucusunu başlatmayı unutmayın: ollama serve
echo.

echo 🚀 2. Backend sunucu başlatılıyor...
cd server
start cmd /k "npm start"
timeout 3 > nul

echo 🎯 3. React uygulaması başlatılıyor...
cd ..
start cmd /k "npm start"

echo.
echo ✅ Tüm servisler başlatıldı!
echo 🌐 React App: http://localhost:3000
echo 🔗 Backend: http://localhost:3001
echo 🤖 Ollama: http://localhost:11434
echo.
echo 📋 Kullanım:
echo - El takibi ve nesne algılama otomatik çalışır
echo - "Analiz Et" butonu ile manuel analiz yapabilirsiniz  
echo - "Dinle" butonu ile sesli komut verebilirsiniz
echo - Görünüm seçicisiyle farklı modlar arasında geçiş yapabilirsiniz
echo.
pause
