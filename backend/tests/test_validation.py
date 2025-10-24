import pytest
from fastapi.testclient import TestClient

def test_validate_batch(client: TestClient):
    response = client.post("/api/upload/validate/test_batch_id")
    assert response.status_code == 200, f"Se esperaba un código de estado 200, pero se obtuvo {response.status_code}. Respuesta: {response.text}"
    data = response.json()
    assert "batch_id" in data, f"No se encontró 'batch_id' en la respuesta. Respuesta: {data}"
    assert "sheets" in data, f"No se encontró 'sheets' en la respuesta. Respuesta: {data}"

def test_select_sheets(client: TestClient):
    sheets_to_select = ["Hoja1", "Hoja2"]
    response = client.post("/api/upload/sheets/test_batch_id", json=sheets_to_select)
    assert response.status_code == 200, f"Se esperaba un código de estado 200, pero se obtuvo {response.status_code}. Respuesta: {response.text}"
    assert response.json() == {"message": "Hojas seleccionadas guardadas correctamente"}, f"Respuesta inesperada. Se obtuvo: {response.json()}"

def test_transform_batch(client: TestClient):
    response = client.post("/api/upload/transform/test_batch_id")
    assert response.status_code == 200, f"Se esperaba un código de estado 200, pero se obtuvo {response.status_code}. Respuesta: {response.text}"
    assert response.json() == {"message": "Lote transformado correctamente"}, f"Respuesta inesperada. Se obtuvo: {response.json()}"

def test_confirm_batch(client: TestClient):
    response = client.post("/api/upload/confirm/test_batch_id")
    assert response.status_code == 200, f"Se esperaba un código de estado 200, pero se obtuvo {response.status_code}. Respuesta: {response.text}"
    assert response.json() == {"message": "Lote confirmado para procesamiento"}, f"Respuesta inesperada. Se obtuvo: {response.json()}"

def test_get_batch_result(client: TestClient):
    response = client.get("/api/upload/result/test_batch_id")
    assert response.status_code == 200, f"Se esperaba un código de estado 200, pero se obtuvo {response.status_code}. Respuesta: {response.text}"
    data = response.json()
    assert "batch_id" in data, f"No se encontró 'batch_id' en la respuesta. Respuesta: {data}"
    assert "sheets" in data, f"No se encontró 'sheets' en la respuesta. Respuesta: {data}"

def test_get_upload_schema(client: TestClient):
    response = client.get("/api/upload/schema")
    assert response.status_code == 200, f"Se esperaba un código de estado 200, pero se obtuvo {response.status_code}. Respuesta: {response.text}"
    data = response.json()
    assert "valid_columns" in data, f"No se encontró 'valid_columns' en la respuesta. Respuesta: {data}"
    assert "semantic_equivalences" in data, f"No se encontró 'semantic_equivalences' en la respuesta. Respuesta: {data}"

# Prueba adicional para verificar el contenido del esquema
def test_upload_schema_content(client: TestClient):
    response = client.get("/api/upload/schema")
    assert response.status_code == 200, f"Se esperaba un código de estado 200, pero se obtuvo {response.status_code}. Respuesta: {response.text}"
    data = response.json()
    assert isinstance(data["valid_columns"], list), f"'valid_columns' debería ser una lista. Se obtuvo: {type(data['valid_columns'])}"
    assert isinstance(data["semantic_equivalences"], dict), f"'semantic_equivalences' debería ser un diccionario. Se obtuvo: {type(data['semantic_equivalences'])}"
    assert len(data["valid_columns"]) > 0, "La lista de columnas válidas no debería estar vacía"
    assert len(data["semantic_equivalences"]) > 0, "El diccionario de equivalencias semánticas no debería estar vacío"
