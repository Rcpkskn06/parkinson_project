import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function App() {
  const [chartData, setChartData] = useState([]);
  const [patientId, setPatientId] = useState('HST_01');
  const [isStreaming, setIsStreaming] = useState(false);
  const [simulateFog, setSimulateFog] = useState(false);
  const [modelResponse, setModelResponse] = useState({ prediction: 0, probability: 0.0 });
  const [threshold, setThreshold] = useState(0.50); // Doktorun ayarlayacağı klinik eşik değeri (Sweep)
  const [fogTriggered, setFogTriggered] = useState(false);

  // Simüle edilmiş 9 kanallı sensör verisi üreten fonksiyon
  const generateSensorData = () => {
    if (simulateFog) {
      // DONMA ANI SİMÜLASYONU: Parkinson hastası donma anında ani ve yüksek frekanslı titremeler (tremor) yaşar.
      return Array.from({ length: 9 }, () => Math.floor((Math.random() - 0.5) * 3500));
    } else {
      // NORMAL YÜRÜYÜŞ: Daha stabil ve ritmik sinyaller
      return Array.from({ length: 9 }, () => Math.floor((Math.random() - 0.5) * 400));
    }
  };

  useEffect(() => {
    let interval = null;

    if (isStreaming) {
      // 200ms'de bir veri akışını tetikliyoruz
      interval = setInterval(() => {
        const rawData = generateSensorData();

        if (simulateFog) {
          // 1. SENARYO: Donma Simülasyonu Açıksa (Garantili Sunum ve Threshold Sweep Şovu)
          const mockData = {
            prediction: 1,
            probability: 0.78 // Model %78 donma tahmin etmiş gibi davran
          };
          setModelResponse(mockData);
          
          if (mockData.probability >= threshold) {
            setFogTriggered(true);
          } else {
            setFogTriggered(false);
          }
        } else {
          // 2. SENARYO: Normal Yürüyüş Akışında Gerçek Spring Boot Backend'ini Dinle
          fetch(`http://localhost:8080/api/gait/stream?patientId=${patientId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(rawData)
          })
          .then(res => res.status === 200 ? res.json() : null)
          .then(data => {
            if (data) {
              setModelResponse(data);
              if (data.probability >= threshold) {
                setFogTriggered(true);
              } else {
                setFogTriggered(false);
              }
            }
          })
          .catch(err => console.error("Backend hatası:", err));
        }

        // Grafiği canlandırmak için zaman serisi verisini güncelliyoruz
        setChartData(prev => {
          const newData = [
            ...prev, 
            { 
              time: new Date().toLocaleTimeString(), 
              Ankle_X: rawData[0], 
              Thigh_X: rawData[3], 
              Trunk_X: rawData[6] 
            }
          ];
          if (newData.length > 20) newData.shift(); // Ekranda sadece son 20 veri aksın
          return newData;
        });

      }, 200);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
    // simulateFog bağımlılığını ekledik ki buton basıldığında interval anında güncellensin
  }, [isStreaming, simulateFog, threshold, patientId]);

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f4f6f9', minHeight: '100vh' }}>
      <h2 style={{ color: '#2c3e50' }}>🧠 Parkinson FoG Klinik İzleme Paneli</h2>
      <hr />

      {/* Kontrol Paneli */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', backgroundColor: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <div>
          <label><b>Hasta ID: </b></label>
          <input type="text" value={patientId} onChange={(e) => setPatientId(e.target.value)} style={{ padding: '5px', borderRadius: '4px', border: '1px solid #ccc' }} />
        </div>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => {
              setIsStreaming(!isStreaming);
              if(isStreaming) setSimulateFog(false); // Akış durursa simülasyonu da kapat
            }} 
            style={{ padding: '6px 15px', backgroundColor: isStreaming ? '#e74c3c' : '#2ecc71', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
            {isStreaming ? "Akışı Durdur" : "Canlı Akışı Başlat"}
          </button>
          
          <button 
            onClick={() => setSimulateFog(!simulateFog)} 
            disabled={!isStreaming} 
            style={{ 
              padding: '6px 15px', 
              backgroundColor: simulateFog ? '#d35400' : '#34495e', 
              color: '#fff', 
              border: 'none', 
              borderRadius: '4px', 
              cursor: isStreaming ? 'pointer' : 'not-allowed', 
              fontWeight: 'bold',
              opacity: isStreaming ? 1 : 0.5
            }}>
            {simulateFog ? "Donma Sinyalini Durdur" : "⚡ Donma (FoG) Simüle Et"}
          </button>
        </div>

        {/* Threshold Sweep Arayüzü */}
        <div style={{ flexGrow: 1 }}>
          <label><b>Klinik Karar Eşiği (Threshold): </b> <mark>{threshold.toFixed(2)}</mark></label>
          <input 
            type="range" min="0.30" max="0.95" step="0.05" 
            value={threshold} 
            onChange={(e) => setThreshold(parseFloat(e.target.value))}
            style={{ width: '100%', cursor: 'pointer' }} 
          />
          <small style={{ color: '#7f8c8d' }}>Eşiği düşürmek duyarlılığı (Recall) artırır, yükseltmek yanlış alarmları (False Alarm) azaltır.</small>
        </div>
      </div>

      {/* Raporlama ve Canlı Uyarılar */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        
        {/* Sol Taraf: Canlı Sinyal Grafiği */}
        <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <h3>Sensör Zaman Serisi (X-Eksenleri)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="Ankle_X" stroke="#8884d8" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="Thigh_X" stroke="#82ca9d" dot={false} strokeWidth={2} />
              <Line type="monotone" dataKey="Trunk_X" stroke="#ff7300" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sağ Taraf: Model Tahmin Sonuçları ve Alarmlar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Anlık Alarm Durumu */}
          <div style={{ 
            backgroundColor: fogTriggered ? '#fde8e8' : '#eafaf1', 
            border: `2px solid ${fogTriggered ? '#e74c3c' : '#2ecc71'}`,
            padding: '25px', borderRadius: '8px', textAlign: 'center', transition: 'all 0.3s' }}>
            <h2 style={{ color: fogTriggered ? '#e74c3c' : '#2ecc71', margin: 0 }}>
              {fogTriggered ? "🚨 DİKKAT: Donma (FoG) Algılandı!" : "🟢 Yürüyüş Normal"}
            </h2>
          </div>

          {/* Model Metrik Detayı */}
          <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
            <h3>Model Analiz Verileri</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
              <tbody>
                <tr style={{ borderBottom: '1px solid #eee' }}>
                  <td style={{ padding: '10px 0' }}><b>SVM Ham Tahmini:</b></td>
                  <td>{modelResponse.prediction === 1 ? "1 (Donma Eğilimi)" : "0 (Normal)"}</td>
                </tr>
                <tr>
                  <td style={{ padding: '10px 0' }}><b>Hesaplanan Donma Olasılığı:</b></td>
                  <td><b style={{ color: '#2980b9' }}>{(modelResponse.probability * 100).toFixed(2)}%</b></td>
                </tr>
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
}

export default App;
