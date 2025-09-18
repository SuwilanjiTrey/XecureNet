import mysql.connector
from flask import Blueprint, request, jsonify

db_routes = Blueprint('db_routes', __name__)

DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '022802',
    'database': 'xecurenet'
}

# === CREATE USER ===
@db_routes.route('/users', methods=['POST'])
def create_user():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password_hash = data.get('password_hash')  # Store pre-hashed password

    if not all([username, email, password_hash]):
        return jsonify({'error': 'Missing required fields'}), 400

    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()

        cursor.execute(
            "INSERT INTO users (username, email, password_hash) VALUES (%s, %s, %s)",
            (username, email, password_hash)
        )
        conn.commit()

        new_user_id = cursor.lastrowid
        cursor.close()
        conn.close()

        return jsonify({'message': 'User created', 'user_id': new_user_id}), 201

    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500


# === READ ALL USERS ===
@db_routes.route('/users', methods=['GET'])
def get_users():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT id, username, email, created_at FROM users")
        users = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(users)

    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500


# === READ USER BY ID ===
@db_routes.route('/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT id, username, email, created_at FROM users WHERE id = %s", (user_id,))
        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if user:
            return jsonify(user)
        else:
            return jsonify({'error': 'User not found'}), 404

    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500


# === UPDATE USER ===
@db_routes.route('/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password_hash = data.get('password_hash')

    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()

        cursor.execute(
            "UPDATE users SET username = %s, email = %s, password_hash = %s WHERE id = %s",
            (username, email, password_hash, user_id)
        )
        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({'error': 'User not found'}), 404

        cursor.close()
        conn.close()

        return jsonify({'message': 'User updated'})

    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500


# === DELETE USER ===
@db_routes.route('/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()

        cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
        conn.commit()

        if cursor.rowcount == 0:
            return jsonify({'error': 'User not found'}), 404

        cursor.close()
        conn.close()

        return jsonify({'message': 'User deleted'})

    except mysql.connector.Error as err:
        return jsonify({'error': str(err)}), 500

