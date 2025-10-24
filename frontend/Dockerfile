# Base Node.js
FROM node:20-alpine

# Directorio de trabajo
WORKDIR /app

# Copia dependencias
COPY package*.json ./

# Instala Angular CLI versión 16 globalmente
RUN npm install -g @angular/cli@16.2.10 && npm install --legacy-peer-deps

# Copia el resto del proyecto
COPY . .

# Expone el puerto de desarrollo
EXPOSE 4200

# Inicia el servidor Angular
CMD ["ng", "serve", "--host", "0.0.0.0", "--port", "4200", "--disable-host-check", "--configuration", "development"]

