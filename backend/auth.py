"""Verify Supabase user access tokens; never use unverified claims for authorization."""
from functools import wraps
from urllib.parse import urlparse
import jwt
from flask import current_app, g, jsonify, request


def require_user(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        base = current_app.config.get('SUPABASE_URL', '').rstrip('/')
        parsed = urlparse(base)
        if parsed.scheme != 'https' or not parsed.netloc:
            return jsonify(error='Authentication is not configured.'), 503
        authorization = request.headers.get('Authorization', '')
        if not authorization.startswith('Bearer ') or not authorization[7:].strip():
            return jsonify(error='Authentication required.'), 401
        try:
            client = jwt.PyJWKClient(f'{base}/auth/v1/.well-known/jwks.json', timeout=5)
            token = authorization[7:].strip()
            key = client.get_signing_key_from_jwt(token)
            claims = jwt.decode(token, key.key, algorithms=['RS256', 'ES256'],
                                audience='authenticated', issuer=f'{base}/auth/v1',
                                options={'require': ['exp', 'iss', 'sub', 'aud']})
            g.user_id = claims['sub']
            g.access_token = token
        except (jwt.PyJWTError, ValueError):
            return jsonify(error='Invalid or expired session.'), 401
        return view(*args, **kwargs)
    return wrapped
