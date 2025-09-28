import { Suspense } from 'react'
import FullIntegratedApp from './FullIntegratedApp.jsx'
// import TestApp from './TestApp.jsx'
// import MinimalTest from './MinimalTest.jsx'
// import IntegratedApp from './components/IntegratedApp.jsx'
import './App.css'

function App() {
  return (
    <div className="App">
      <Suspense fallback={
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white'
        }}>
          <div style={{ textAlign: 'center' }}>
            <h2>🤖 AI Güvenlik Asistanı Yükleniyor...</h2>
            <p>Kamera, Nesne Algılama ve Sesli İletişim Hazırlanıyor...</p>
          </div>
        </div>
      }>
        <FullIntegratedApp />
      </Suspense>
    </div>
  )
}

export default App
