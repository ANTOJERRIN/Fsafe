from backend.app import create_app
from backend.auth import require_user
from flask import g, jsonify


def test_health_and_headers():
    client = create_app({'TESTING': True}).test_client()
    response = client.get('/api/health')
    assert response.status_code == 200
    assert response.json['backend'] == 'flask'
    assert response.headers['X-Content-Type-Options'] == 'nosniff'


def test_unknown_api_is_json():
    response = create_app({'TESTING': True}).test_client().get('/api/missing')
    assert response.status_code == 404
    assert response.is_json


def test_sms_validation_and_fallback():
    client = create_app({'TESTING': True}).test_client()
    assert client.post('/api/analyze/sms', json={'message': 'hey'}).status_code == 400
    assert client.post('/api/analyze/sms', json={'message': 'a' * 5001}).status_code == 400
    response = client.post('/api/analyze/sms', json={'message': 'Urgent! Send your OTP immediately'})
    assert response.status_code == 200
    assert response.json['riskLevel'] == 'High'
    assert response.json['analysisSource'] == 'rule-based-fallback'


def test_auth_fails_closed():
    app = create_app({'TESTING': True})
    @app.get('/api/protected')
    @require_user
    def protected():
        return jsonify(user=g.user_id)
    client = app.test_client()
    assert client.get('/api/protected').status_code == 503
    app.config['SUPABASE_URL'] = 'https://example.supabase.co'
    assert client.get('/api/protected').status_code == 401
