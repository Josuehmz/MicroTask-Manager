# 🚀 Cómo Ejecutar MicroTask Manager

## ⚡ Pasos súper simples:

### 1. Instalar Docker Desktop
- Ve a: https://www.docker.com/products/docker-desktop/
- Descargar e instalar
- Reiniciar computadora

### 2. Ejecutar el proyecto
```bash
docker compose up --build
```

### 3. ¡Listo!
- 🌐 Abrir: http://localhost:3000/api/docs
- 🔍 Estado: http://localhost:3000/api/health

## 🛠️ Comandos útiles:

```bash
# Iniciar
docker compose up --build

# Detener (Ctrl+C o en otra terminal)
docker compose down

# Si hay problemas, limpiar todo:
docker compose down -v && docker compose up --build

# Ver logs:
docker compose logs -f
```

## 🎯 Probar la API:

1. **Registrarse**:
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@ejemplo.com",
       "firstName": "Test",
       "lastName": "User", 
       "password": "password123"
     }'
   ```

2. **Login** (guardar el access_token):
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@ejemplo.com",
       "password": "password123"
     }'
   ```

3. **Crear tarea**:
   ```bash
   curl -X POST http://localhost:3000/api/tasks \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <TU_ACCESS_TOKEN>" \
     -d '{
       "title": "Mi primera tarea",
       "description": "Descripción de prueba",
       "priority": "high"
     }'
   ```

¡Eso es todo! 🎉

