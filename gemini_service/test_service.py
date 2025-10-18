"""Quick test of gemini_service routes"""
import sys
sys.path.insert(0, '.')
from gemini_service import app

with app.test_client() as client:
    # Test GET /
    response = client.get('/')
    print(f"GET / : {response.status_code}")
    print(response.get_json())
    print()
    
    # Test GET /explain
    response = client.get('/explain')
    print(f"GET /explain : {response.status_code}")
    print(response.get_json())
    print()
    
    # Test POST /explain
    response = client.post('/explain', json={"prompt": "test"})
    print(f"POST /explain : {response.status_code}")
    print(response.get_json())
