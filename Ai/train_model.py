# ml/train_model.py
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score, precision_score, recall_score
from sklearn.preprocessing import StandardScaler
from joblib import dump
import os

# Create models directory if it doesn't exist
os.makedirs('ml/models', exist_ok=True)

# Load dataset
df = pd.read_csv('ml/creditcard.csv')

# Features and target
X = df.drop(columns=['Time', 'Class'])
y = df['Class']

# Scale the Amount column
scaler = StandardScaler()
X['Amount'] = scaler.fit_transform(X[['Amount']])

# Train-test split
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

# Model training with better parameters
model = RandomForestClassifier(
    n_estimators=200,
    max_depth=10,
    min_samples_split=5,
    min_samples_leaf=2,
    random_state=42,
    n_jobs=-1,
    class_weight='balanced'
)
model.fit(X_train, y_train)

# Evaluate
y_pred = model.predict(X_test)
print("Accuracy:", accuracy_score(y_test, y_pred))
print("Precision:", precision_score(y_test, y_pred))
print("Recall:", recall_score(y_test, y_pred))
print(classification_report(y_test, y_pred))

# Save model and scaler
dump(model, 'ml/models/fraud_model.pkl')
dump(scaler, 'ml/models/scaler.pkl')
print("Model saved to ml/models/fraud_model.pkl")
