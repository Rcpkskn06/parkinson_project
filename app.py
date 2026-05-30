from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import joblib
import numpy as np

app = FastAPI(title="Parkinson FoG Detection Service")

# 1. En başta eğittiğimiz güçlü modelleri yükleyelim
try:
    svm_model = joblib.load("outputs/fog_svm_model.pkl")
    scaler = joblib.load("outputs/data_scaler.pkl")
    print("[BAŞARILI] .pkl Modelleri belleğe yüklendi!")
except Exception as e:
    print(f"[HATA] Modeller yüklenemedi: {str(e)}")

# Java'dan gelecek veri formatını tanımlıyoruz (63 adet float özellik)
class FeatureRequest(BaseModel):
    features: list[float]

@app.post("/predict")
def predict_fog(request: FeatureRequest):
    if len(request.features) != 63:
        raise HTTPException(status_code=400, detail="Eksik veya fazla özellik! Tam olarak 63 boyutlu vektör bekleniyor.")
    
    try:
        # Gelen listeyi numpy array'e çevir ve reshape et (1 satır, 63 sütun)
        features_np = np.array(request.features).reshape(1, -1)
        
        # 1. Veriyi ölçeklendir (Scale)
        features_scaled = scaler.transform(features_np)
        
        # 2. Tahmin yap (0 veya 1)
        prediction = svm_model.predict(features_scaled)[0]
        
        # 3. Olasılık skorunu al (Klinik eşik testi - threshold sweep için çok kritik!)
        probability = svm_model.predict_proba(features_scaled)[0][1]
        
        return {
            "prediction": int(prediction),      # 0: Normal, 1: Donma
            "probability": float(probability)   # Örn: 0.76 (Donma olasılığı)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Model tahmini esnasında hata: {str(e)}")

# Sunucuyu başlatmak için terminalden: uvicorn app:app --reload --port 8000