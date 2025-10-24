import sys
import os
import pytest
from urllib.request import urlopen
from urllib.error import URLError

# Add the project root directory to Python path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
sys.path.insert(0, backend_dir)
print(f"Python path: {sys.path}")

try:
    from app.main import app
    print("Successfully imported app.main")
except ImportError as e:
    print(f"Error importing app.main: {e}")

from fastapi.testclient import TestClient

BASE_URL = "http://localhost:8000"

def is_server_running():
    try:
        with urlopen(f"{BASE_URL}/docs", timeout=5) as response:
            return response.status == 200
    except URLError:
        return False

@pytest.fixture(scope="session", autouse=True)
def check_server():
    if not is_server_running():
        pytest.fail("El servidor FastAPI no está en ejecución en http://localhost:8000")

@pytest.fixture(scope="module")
def client():
    with TestClient(app, base_url=BASE_URL) as c:
        yield c



