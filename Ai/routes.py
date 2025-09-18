
# api/routes.py
from predict import FraudPredictor
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from joblib import load

app = Flask(__name__)
CORS(app)

model = load('fraud_model.joblib')  # Load trained model

@app.route('/predict', methods=['POST'])
def predict():
    data = request.json.get('features')  # Expecting an array of V1-V28 values
    if not data or len(data) != 28:
        return jsonify({'error': 'Invalid input. Expected 28 features.'}), 400

    prediction = model.predict([data])[0]
    return jsonify({'fraudulent': bool(prediction)})



predictor = FraudPredictor()

@ai_routes.route('/ai/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        result = predictor.predict(data)
        return jsonify(result)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
