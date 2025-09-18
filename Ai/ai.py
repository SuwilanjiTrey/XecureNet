#ai.py

import pickle
import numpy as np
from flask import Blueprint, request, jsonify
import joblib
import os

# Get the absolute path to this script's directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))


# Build full path to model
MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'models', 'fraud_model.pkl')
#print(MODEL_PATH)

# Load the trained model
with open(MODEL_PATH, 'rb') as model_file:
    model = joblib.load(model_file)

# Create a Flask Blueprint for AI routes
ai_routes = Blueprint('ai_routes', __name__)

# GET route to check if AI is ready
@ai_routes.route('/ai/status', methods=['GET'])
def ai_status():
    return jsonify({"status": "ready", "message": "AI model loaded and ready to predict."})

# POST route to receive transaction data and predict fraud
@ai_routes.route('/ai/predict', methods=['POST'])
def predict():
    try:
        data = request.json

        # Ensure that V1-V28 and Amount are present
        expected_keys = [f"V{i}" for i in range(1, 29)] + ["Amount"]
        if not all(key in data for key in expected_keys):
            return jsonify({"error": "Missing features in request data."}), 400

        # Convert input data to numpy array
        features = [float(data[key]) for key in expected_keys]
        features = np.array(features).reshape(1, -1)

        # Predict using the model
        prediction = model.predict(features)[0]
        is_fraud = bool(prediction)

        return jsonify({
            "fraudulent": is_fraud,
            "message": "Transaction flagged as fraudulent!" if is_fraud else "Transaction is normal."
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

