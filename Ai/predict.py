# ai/predict.py
import numpy as np
import joblib
import os

class FraudPredictor:
    def __init__(self):
        model_path = os.path.join(os.path.dirname(__file__), 'models/fraud_model.pkl')
        scaler_path = os.path.join(os.path.dirname(__file__), 'models/scaler.pkl')
        
        self.model = joblib.load(model_path)
        self.scaler = joblib.load(scaler_path)
    
    def predict(self, features):
        # Scale the Amount feature
        features['Amount'] = self.scaler.transform([[features['Amount']]])[0][0]
        
        # Convert to array in the right order
        feature_array = np.array([[features[f'V{i}'] for i in range(1, 29)] + [features['Amount']]])
        
        # Predict
        prediction = self.model.predict(feature_array)[0]
        probability = self.model.predict_proba(feature_array)[0][1]
        
        return {
            'is_fraud': bool(prediction),
            'fraud_probability': float(probability),
            'risk_score': int(probability * 1000)
        }
