# XLS Uploader

Este proyecto es una aplicación web para cargar y procesar archivos Excel (.xls, .xlsx). Utiliza Angular 16 para el frontend y FastAPI para el backend.

## Requisitos previos

- Docker
- Docker Compose

## Inicialización del proyecto con Docker Compose

1. Clona el repositorio:
   ```
   git clone https://github.com/IvanJacanamijoy/cargador_xls_angular
   cd cargador_xls_angular
   ```

2. Crea un archivo `.env` en la carpeta backend del proyecto con las siguientes variables de entorno:
   ```
   # Backend
   APP_NAME=
   DEBUG=

   # Database
   DATABASE_HOST=
   DATABASE_PORT=
   DATABASE_USER=
   DATABASE_PASSWORD=
   DATABASE_NAME=

   # Server
   SERVER_HOST=0.0.0.0
   SERVER_PORT=8000

   # Upload
   MAX_FILE_SIZE=52428800
   CHUNK_SIZE=500

   # Frontend
   VITE_API_URL=

   ```

3. Construye y ejecuta los contenedores con Docker Compose:
   ```
   docker-compose up --build
   ```

   Este comando construirá las imágenes necesarias y iniciará los contenedores para el frontend, backend y la base de datos.

4. Una vez que los contenedores estén en funcionamiento, puedes acceder a la aplicación:
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:8000
   - Documentación de la API (Swagger UI): http://localhost:8000/docs

## Detener la aplicación

Para detener la aplicación y los contenedores, utiliza:
```
docker-compose down
```

## Estructura del proyecto

- `frontend/`: Contiene el código fuente del frontend Angular.
- `backend/`: Contiene el código fuente del backend FastAPI.
- `docker-compose.yml`: Configuración para ejecutar el proyecto con Docker Compose.
- `Dockerfile.frontend`: Dockerfile para construir la imagen del frontend.
- `Dockerfile.backend`: Dockerfile para construir la imagen del backend.

## Desarrollo

Si necesitas hacer cambios en el código:

1. Realiza los cambios necesarios en los archivos del frontend o backend.
2. Reconstruye los contenedores:
   ```
   docker-compose up --build
   ```

## Solución de problemas

- Si encuentras problemas con los permisos de archivos, asegúrate de que los archivos en los directorios `frontend/` y `backend/` tengan los permisos correctos.
- Si los contenedores no se inician correctamente, verifica los logs con `docker-compose logs`.

## Contribuir

Si deseas contribuir al proyecto, por favor:

1. Haz un fork del repositorio.
2. Crea una nueva rama para tu función: `git checkout -b feature/AmazingFeature`.
3. Haz commit de tus cambios: `git commit -m 'Add some AmazingFeature'`.
4. Empuja la rama: `git push origin feature/AmazingFeature`.
5. Abre un Pull Request.
# backend_cargadorxls
