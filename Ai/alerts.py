# alerts.py
from flask import Blueprint, request, jsonify
from db_config import get_db_connection

alerts_routes = Blueprint('alerts_routes', __name__)

@alerts_routes.route('/alerts', methods=['GET'])
def get_alerts():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 20")
        alerts = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(alerts)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@alerts_routes.route('/alerts', methods=['POST'])
def create_alert():
    data = request.json
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # Check if transaction exists first
        transaction_id = data.get("transaction_id")
        if transaction_id:
            cursor.execute("SELECT id FROM transactions WHERE id = %s", (transaction_id,))
            if not cursor.fetchone():
                cursor.close()
                conn.close()
                return jsonify({"error": "Transaction not found"}), 404

        query = """
            INSERT INTO alerts (transaction_id, alert_type, message)
            VALUES (%s, %s, %s)
        """
        cursor.execute(query, (
            data.get("transaction_id"),
            data.get("alert_type"),
            data.get("message")
        ))
        conn.commit()

        new_id = cursor.lastrowid
        cursor.close()
        conn.close()

        return jsonify({"message": "Alert created", "id": new_id}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500