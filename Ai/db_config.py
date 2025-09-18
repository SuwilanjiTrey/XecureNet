# db_config.py

import mysql.connector

DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': '022802',
    'database': 'xecurenet'
}

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

