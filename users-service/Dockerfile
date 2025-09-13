FROM node:18-alpine

WORKDIR /app

# Copiar archivos de configuración
COPY package*.json ./
COPY tsconfig*.json ./
COPY nest-cli.json ./

# Instalar dependencias
RUN npm install

# Copiar código fuente
COPY src/ ./src/

# Construir la aplicación
RUN npm run build

# Exponer puerto
EXPOSE 3003

# Comando para ejecutar la aplicación
CMD ["npm", "run", "start:prod"]
