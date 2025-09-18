# transactions.py

from flask import Blueprint, request, jsonify
from db_config import get_db_connection

transactions_routes = Blueprint('transactions_routes', __name__)

@transactions_routes.route('/transactions', methods=['GET'])
def get_transactions():
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT * FROM transactions LIMIT 20")
        transactions = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(transactions)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# transactions.py

@transactions_routes.route('/transactions', methods=['POST'])
def create_transaction():
    data = request.json

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        query = """
            INSERT INTO transactions (
                user_id, amount, v1, v2, v3, v4, v5, v6, v7, v8, v9, v10, v11, v12, v13,
                v14, v15, v16, v17, v18, v19, v20, v21, v22, v23, v24, v25, v26, v27, v28,
                is_fraud  # Changed from is_fraudulent to is_fraud
            )
            VALUES (
                %(user_id)s, %(amount)s, %(v1)s, %(v2)s, %(v3)s, %(v4)s, %(v5)s, %(v6)s, %(v7)s,
                %(v8)s, %(v9)s, %(v10)s, %(v11)s, %(v12)s, %(v13)s, %(v14)s, %(v15)s, %(v16)s,
                %(v17)s, %(v18)s, %(v19)s, %(v20)s, %(v21)s, %(v22)s, %(v23)s, %(v24)s,
                %(v25)s, %(v26)s, %(v27)s, %(v28)s, %(is_fraud)s  # Changed from is_fraudulent to is_fraud
            )
        """

        cursor.execute(query, data)
        conn.commit()

        new_id = cursor.lastrowid
        cursor.close()
        conn.close()

        return jsonify({"message": "Transaction created", "id": new_id}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500