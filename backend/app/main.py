import logging
from fastapi import FastAPI
from app.database import init_db
from app.routes import upload, data, validation, statistics
from fastapi.middleware.cors import CORSMiddleware
from app.ws.websocket_routes import router as websocket_router

# Configuración del logging
logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
                    datefmt='%Y-%m-%d %H:%M:%S')

logger = logging.getLogger(__name__)

app = FastAPI(title="Cargador XLS")

# CORS: permite solicitudes desde el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],  # ajusta esto a la URL de tu frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api", tags=["upload"])
app.include_router(data.router, prefix="/api", tags=["data"])
app.include_router(websocket_router, tags=["websocket"])
app.include_router(validation.router, prefix="/api/upload", tags=["validation"])
app.include_router(statistics.router, prefix="/api", tags=["statistics"])

@app.on_event("startup")
def startup():
    logger.info("Iniciando la aplicación")
    init_db()
    logger.info("Base de datos inicializada")
