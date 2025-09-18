# server.py
from flask import Flask
from ai import ai_routes  # Import the Blueprint
from db import db_routes as users_routes
from transactions import transactions_routes
from alerts import alerts_routes
from ai_rout import advanced_ai_routes  # Import the new blueprint
from flask_cors import CORS

app = Flask(__name__)
app.register_blueprint(ai_routes)
app.register_blueprint(users_routes)
app.register_blueprint(transactions_routes)
app.register_blueprint(alerts_routes)
app.register_blueprint(advanced_ai_routes)  # Register the new blueprint
CORS(app, origins=['http://localhost:3000', 'http://localhost:8080'])

@app.route('/')
def home():
    return "👋 Hello from XecureNet Flask server!"

@app.route('/ping')
def ping():
    return {"status": "OK", "message": "pong"}

if __name__ == '__main__':
    app.run(debug=True)