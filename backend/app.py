"""Flask application factory for the SafeCampus backend migration."""
import os
import re
from flask import Flask, jsonify
from flask import request
from werkzeug.exceptions import HTTPException


def create_app(test_config=None):
    app = Flask(__name__)
    app.config.update(MAX_CONTENT_LENGTH=100 * 1024, SUPABASE_URL=os.environ.get('SUPABASE_URL', ''))
    if test_config:
        app.config.update(test_config)

    @app.get('/api/health')
    def health():
        return jsonify(status='ok', service='SafeCampus AI', backend='flask')

    @app.post('/api/analyze/sms')
    def analyze_sms():
        body = request.get_json(silent=True)
        message = body.get('message') if isinstance(body, dict) else None
        if not isinstance(message, str) or len(message.strip()) < 5:
            return jsonify(error='Please enter an SMS message of at least 5 characters.'), 400
        if len(message) > 5000:
            return jsonify(error='SMS message exceeds the 5,000-character analysis limit.'), 400
        indicators = []
        score = 0
        patterns = [
            (r'\b(otp|one[- ]time password|pin|mpin|cvv|passcode|password)\b', 'References an authentication code or password', 3),
            (r'\b(kyc|pan card|aadhaar|account blocked|suspended|deactivated|frozen|expire|terminated)\b', 'Mentions identity verification or account suspension', 2),
            (r'\b(urgent|immediately|within \d+ hours|today only|last warning|final notice|act now)\b', 'Uses language that pressures a quick reaction', 2),
            (r'\b(pay|fee|fine|penalty|deposit|transfer|upi|refund|cashback|won|lottery|prize|reward)\b', 'Mentions a payment, fee, refund, or prize', 2),
            (r'https?://[^\s]+|\bwww\.[^\s]+', 'Contains a link whose destination should be verified', 1),
        ]
        for pattern, label, weight in patterns:
            if re.search(pattern, message, re.IGNORECASE):
                indicators.append(label)
                score += weight
        return jsonify(
            riskLevel='High' if score >= 4 else 'Medium' if score >= 2 else 'Low',
            indicators=indicators or ['No common patterns matched these limited local checks'],
            explanation='This assessment checks common warning patterns. Legitimate messages can match these patterns, and scams can avoid them.',
            recommendedActions=['Do not share passwords, PINs, or one-time codes.', 'Verify unexpected requests using a known official app, website, or phone number.'],
            uncertaintyNote='Educational awareness assessment only; independently verify any suspicious message.',
            analysisSource='rule-based-fallback',
            fallbackNotice='Flask currently uses preliminary local checks; AI analysis is not yet connected.',
        )

    @app.after_request
    def security_headers(response):
        response.headers['X-Content-Type-Options'] = 'nosniff'
        response.headers['X-Frame-Options'] = 'DENY'
        response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        return response

    @app.errorhandler(HTTPException)
    def http_error(error):
        if error.code == 413:
            return jsonify(error='Request body exceeds the 100 KB limit.'), 413
        if error.code == 400:
            return jsonify(error='Invalid request.'), 400
        return jsonify(error=error.name), error.code

    return app


app = create_app()

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=int(os.environ.get('PORT', '5000')), debug=False)
