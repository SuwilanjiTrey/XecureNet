# advanced_ai.py
import os
import json
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from flask_cors import cross_origin
from joblib import load
from db_config import get_db_connection
import mysql.connector
from mysql.connector import Error

# Get the absolute path to this script's directory
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, 'ml', 'models', 'fraud_model.pkl')

# Load the trained model
try:
    model = load(MODEL_PATH)
    model_loaded = True
except:
    model_loaded = False

# Create a Flask Blueprint for advanced AI routes
advanced_ai_routes = Blueprint('advanced_ai_routes', __name__)

# Helper function to get risk category based on score
def get_risk_category(score):
    if score < 250:
        return "Low"
    elif score < 500:
        return "Medium"
    elif score < 750:
        return "High"
    else:
        return "Critical"

# Helper function to create audit log
def create_audit_log(user_id, action, target_type, target_id, details):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        query = """
            INSERT INTO audit_logs (user_id, action, target_type, target_id, details, timestamp)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        cursor.execute(query, (user_id, action, target_type, target_id, json.dumps(details), datetime.now()))
        conn.commit()
        
        cursor.close()
        conn.close()
        return True
    except Exception as e:
        print(f"Error creating audit log: {e}")
        return False

# Helper function to create alert
def create_alert(transaction_id, alert_type, message):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        
        query = """
            INSERT INTO alerts (transaction_id, alert_type, message, timestamp)
            VALUES (%s, %s, %s, %s)
        """
        cursor.execute(query, (transaction_id, alert_type, message, datetime.now()))
        conn.commit()
        
        alert_id = cursor.lastrowid
        cursor.close()
        conn.close()
        return alert_id
    except Exception as e:
        print(f"Error creating alert: {e}")
        return None

# Route to flag a transaction as suspicious
@advanced_ai_routes.route('/ai/flag-transaction', methods=['POST'])
@cross_origin()
def flag_transaction():
    try:
        data = request.json
        transaction_id = data.get('transaction_id')
        reason = data.get('reason', 'Suspicious activity detected')
        user_id = data.get('user_id')  # Admin user performing the action
        
        if not transaction_id:
            return jsonify({"error": "Transaction ID is required"}), 400
        
        # Update transaction to flag it
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if transaction exists
        cursor.execute("SELECT * FROM transactions WHERE id = %s", (transaction_id,))
        transaction = cursor.fetchone()
        
        if not transaction:
            cursor.close()
            conn.close()
            return jsonify({"error": "Transaction not found"}), 404
        
        # Update transaction to flag it (but not block)
        cursor.execute(
            "UPDATE transactions SET risk_score = 500, is_fraud = TRUE WHERE id = %s",
            (transaction_id,)
        )
        conn.commit()
        
        # Create an alert
        alert_id = create_alert(transaction_id, "flagged", f"Transaction flagged: {reason}")
        
        # Create audit log
        create_audit_log(
            user_id=user_id,
            action="flag_transaction",
            target_type="transaction",
            target_id=transaction_id,
            details={"reason": reason, "alert_id": alert_id}
        )
        
        cursor.close()
        conn.close()
        
        return jsonify({
            "success": True,
            "message": "Transaction flagged successfully",
            "transaction_id": transaction_id,
            "alert_id": alert_id
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route to block a transaction
@advanced_ai_routes.route('/ai/block-transaction', methods=['POST'])
@cross_origin()
def block_transaction():
    try:
        data = request.json
        transaction_id = data.get('transaction_id')
        reason = data.get('reason', 'Fraudulent activity detected')
        user_id = data.get('user_id')  # Admin user performing the action
        
        if not transaction_id:
            return jsonify({"error": "Transaction ID is required"}), 400
        
        # Update transaction to block it
        conn = get_db_connection()
        cursor = conn.cursor()
        
        # Check if transaction exists
        cursor.execute("SELECT * FROM transactions WHERE id = %s", (transaction_id,))
        transaction = cursor.fetchone()
        
        if not transaction:
            cursor.close()
            conn.close()
            return jsonify({"error": "Transaction not found"}), 404
        
        # Update transaction to block it
        cursor.execute(
            "UPDATE transactions SET risk_score = 1000, is_fraud = TRUE WHERE id = %s",
            (transaction_id,)
        )
        conn.commit()
        
        # Create an alert
        alert_id = create_alert(transaction_id, "blocked", f"Transaction blocked: {reason}")
        
        # Create audit log
        create_audit_log(
            user_id=user_id,
            action="block_transaction",
            target_type="transaction",
            target_id=transaction_id,
            details={"reason": reason, "alert_id": alert_id}
        )
        
        cursor.close()
        conn.close()
        
        return jsonify({
            "success": True,
            "message": "Transaction blocked successfully",
            "transaction_id": transaction_id,
            "alert_id": alert_id
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route to generate a transaction report
@advanced_ai_routes.route('/ai/report/transaction/<int:transaction_id>', methods=['GET'])
@cross_origin()
def generate_transaction_report(transaction_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get transaction details
        cursor.execute("SELECT * FROM transactions WHERE id = %s", (transaction_id,))
        transaction = cursor.fetchone()
        
        if not transaction:
            cursor.close()
            conn.close()
            return jsonify({"error": "Transaction not found"}), 404
        
        # Get user details
        cursor.execute("SELECT username, email FROM users WHERE id = %s", (transaction['user_id'],))
        user = cursor.fetchone()
        
        # Get related alerts
        cursor.execute("SELECT * FROM alerts WHERE transaction_id = %s", (transaction_id,))
        alerts = cursor.fetchall()
        
        # Generate risk assessment
        risk_score = transaction['risk_score']
        risk_category = get_risk_category(risk_score)
        
        # Create report data
        report = {
            "transaction": transaction,
            "user": user,
            "alerts": alerts,
            "risk_assessment": {
                "score": risk_score,
                "category": risk_category,
                "factors": [
                    "Transaction amount analysis",
                    "Geographic location patterns",
                    "Time-based behavioral analysis",
                    "Merchant category analysis"
                ]
            },
            "generated_at": datetime.now().isoformat()
        }
        
        cursor.close()
        conn.close()
        
        return jsonify(report), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route to generate a user report
@advanced_ai_routes.route('/ai/report/user/<int:user_id>', methods=['GET'])
@cross_origin()
def generate_user_report(user_id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Get user details
        cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()
        
        if not user:
            cursor.close()
            conn.close()
            return jsonify({"error": "User not found"}), 404
        
        # Get user transactions
        cursor.execute(
            "SELECT * FROM transactions WHERE user_id = %s ORDER BY timestamp DESC LIMIT 50",
            (user_id,)
        )
        transactions = cursor.fetchall()
        
        # Get user alerts
        cursor.execute("""
            SELECT a.* FROM alerts a
            JOIN transactions t ON a.transaction_id = t.id
            WHERE t.user_id = %s
            ORDER BY a.timestamp DESC
        """, (user_id,))
        alerts = cursor.fetchall()
        
        # Calculate user risk metrics
        total_transactions = len(transactions)
        flagged_transactions = sum(1 for t in transactions if t['is_fraud'])
        risk_percentage = (flagged_transactions / total_transactions * 100) if total_transactions > 0 else 0
        
        # Determine user risk profile
        if risk_percentage < 5:
            risk_profile = "Low"
        elif risk_percentage < 15:
            risk_profile = "Medium"
        elif risk_percentage < 30:
            risk_profile = "High"
        else:
            risk_profile = "Critical"
        
        # Create report data
        report = {
            "user": user,
            "transactions": transactions,
            "alerts": alerts,
            "risk_metrics": {
                "total_transactions": total_transactions,
                "flagged_transactions": flagged_transactions,
                "risk_percentage": risk_percentage,
                "risk_profile": risk_profile
            },
            "generated_at": datetime.now().isoformat()
        }
        
        cursor.close()
        conn.close()
        
        return jsonify(report), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route to get training data for model regression
@advanced_ai_routes.route('/ai/analytics/training-data', methods=['GET'])
@cross_origin()
def get_training_data():
    try:
        # Get query parameters
        days = request.args.get('days', 30, type=int)
        limit = request.args.get('limit', 1000, type=int)
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Calculate date range
        end_date = datetime.now()
        start_date = end_date - timedelta(days=days)
        
        # Get transactions for training data
        cursor.execute("""
            SELECT 
                id, user_id, amount, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, 
                v11, v12, v13, v14, v15, v16, v17, v18, v19, v20, v21, v22, 
                v23, v24, v25, v26, v27, v28, is_fraud
            FROM transactions 
            WHERE timestamp BETWEEN %s AND %s
            ORDER BY timestamp DESC
            LIMIT %s
        """, (start_date, end_date, limit))
        
        transactions = cursor.fetchall()
        
        # Get statistics
        cursor.execute("""
            SELECT 
                COUNT(*) as total_count,
                SUM(is_fraud) as fraud_count,
                AVG(amount) as avg_amount,
                AVG(risk_score) as avg_risk_score
            FROM transactions 
            WHERE timestamp BETWEEN %s AND %s
        """, (start_date, end_date))
        
        stats = cursor.fetchone()
        
        cursor.close()
        conn.close()
        
        return jsonify({
            "transactions": transactions,
            "statistics": stats,
            "date_range": {
                "start": start_date.isoformat(),
                "end": end_date.isoformat()
            },
            "model_loaded": model_loaded
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route to raise an alert for a customer
@advanced_ai_routes.route('/ai/raise-alert', methods=['POST'])
@cross_origin()
def raise_alert():
    try:
        data = request.json
        user_id = data.get('user_id')
        transaction_id = data.get('transaction_id')
        alert_type = data.get('alert_type', 'security')
        message = data.get('message', 'Suspicious activity detected')
        severity = data.get('severity', 'medium')  # low, medium, high, critical
        
        if not user_id:
            return jsonify({"error": "User ID is required"}), 400
        
        # Create the alert
        alert_id = create_alert(transaction_id, alert_type, message)
        
        if not alert_id:
            return jsonify({"error": "Failed to create alert"}), 500
        
        # Create audit log
        create_audit_log(
            user_id=user_id,
            action="raise_alert",
            target_type="alert",
            target_id=alert_id,
            details={
                "transaction_id": transaction_id,
                "alert_type": alert_type,
                "severity": severity,
                "message": message
            }
        )
        
        return jsonify({
            "success": True,
            "message": "Alert raised successfully",
            "alert_id": alert_id
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# Route to get audit logs for admin
@advanced_ai_routes.route('/ai/audit-logs', methods=['GET'])
@cross_origin()
def get_audit_logs():
    try:
        # Get query parameters
        page = request.args.get('page', 1, type=int)
        per_page = request.args.get('per_page', 20, type=int)
        user_id = request.args.get('user_id', type=int)
        action = request.args.get('action')
        target_type = request.args.get('target_type')
        
        # Calculate offset
        offset = (page - 1) * per_page
        
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        
        # Build query conditions
        conditions = []
        params = []
        
        if user_id:
            conditions.append("user_id = %s")
            params.append(user_id)
        
        if action:
            conditions.append("action = %s")
            params.append(action)
        
        if target_type:
            conditions.append("target_type = %s")
            params.append(target_type)
        
        where_clause = ""
        if conditions:
            where_clause = "WHERE " + " AND ".join(conditions)
        
        # Get audit logs
        query = f"""
            SELECT * FROM audit_logs
            {where_clause}
            ORDER BY timestamp DESC
            LIMIT %s OFFSET %s
        """
        cursor.execute(query, params + [per_page, offset])
        logs = cursor.fetchall()
        
        # Get total count
        count_query = f"""
            SELECT COUNT(*) as total FROM audit_logs
            {where_clause}
        """
        cursor.execute(count_query, params)
        count_result = cursor.fetchone()
        total = count_result['total']
        
        cursor.close()
        conn.close()
        
        return jsonify({
            "logs": logs,
            "pagination": {
                "page": page,
                "per_page": per_page,
                "total": total,
                "pages": (total + per_page - 1) // per_page
            }
        }), 200
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500