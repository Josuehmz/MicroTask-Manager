# MicroTask Manager

Sistema de gestión de tareas con arquitectura de microservicios desarrollado con NestJS para una prueba técnica de backend.

## 🚀 Características Principales

- **Arquitectura de Microservicios**: Separación clara de responsabilidades
- **Autenticación JWT**: Sistema seguro de autenticación con refresh tokens
- **API Gateway**: Punto de entrada único para todos los servicios
- **Base de Datos Dual**: PostgreSQL para datos relacionales, MongoDB para logs
- **Contenedores Docker**: Fácil despliegue y escalabilidad
- **Documentación Swagger**: APIs completamente documentadas
- **Auditoría**: Registro completo de acciones en las tareas

## 🏗️ Arquitectura del Sistema

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Gateway   │    │  Auth Service   │    │  Tasks Service  │
│   (Port 3000)   │    │   (Port 3001)   │    │   (Port 3002)   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Users Service  │    │   PostgreSQL    │    │    MongoDB      │
│   (Port 3003)   │    │   (Port 5432)   │    │   (Port 27017)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                       ┌─────────────────┐
                       │      Redis      │
                       │   (Port 6379)   │
                       └─────────────────┘
```

### Microservicios

1. **API Gateway** (Puerto 3000)
   - Punto de entrada único
   - Enrutamiento de peticiones
   - Autenticación centralizada
   - Documentación unificada

2. **Auth Service** (Puerto 3001)
   - Registro y autenticación de usuarios
   - Gestión de tokens JWT
   - Validación de permisos

3. **Tasks Service** (Puerto 3002)
   - CRUD completo de tareas
   - Asignación de tareas
   - Filtrado y búsqueda
   - Auditoría con MongoDB

4. **Users Service** (Puerto 3003)
   - Gestión de perfiles de usuario
   - Búsqueda de usuarios
   - Lista de usuarios asignables

## 🛠️ Tecnologías Utilizadas

- **Framework**: NestJS
- **Base de Datos**: PostgreSQL + MongoDB
- **Autenticación**: JWT + Passport
- **Contenedores**: Docker + Docker Compose
- **Validación**: Class Validator
- **Documentación**: Swagger
- **ORM/ODM**: TypeORM (PostgreSQL) + Mongoose (MongoDB)

## 📋 Prerrequisitos

- **Docker Desktop** (única dependencia necesaria)

## 🚀 Cómo Ejecutar

### ⚡ **Súper simple:**

1. **Instalar Docker Desktop**: https://www.docker.com/products/docker-desktop/
2. **Ejecutar**: `docker compose up --build`  
3. **¡Listo!**: Accede a la documentación de APIs:
   - **Auth Service**: http://localhost:3001/api/docs
   - **Tasks Service**: http://localhost:3002/api/docs  
   - **Users Service**: http://localhost:3003/api/docs

> 📖 **¿Necesitas más detalles?** Ver: [COMO_EJECUTAR.md](./COMO_EJECUTAR.md)

## 📚 Documentación de APIs

### 🎯 **Endpoints de Documentación Funcionales:**

> ⭐ **ENDPOINT PRINCIPAL**: **http://localhost:3001/api/docs**  
> Este es el punto de entrada del sistema y donde debes comenzar para registrarte/hacer login.

#### **Auth Service - http://localhost:3001/api/docs** (⭐ Principal)
Centro de autenticación y punto de entrada del sistema:

- `POST /auth/register` - Registrar usuario
- `POST /auth/login` - Iniciar sesión  
- `GET /auth/profile` - Obtener perfil
- `POST /auth/validate` - Validar token
- `POST /auth/refresh` - Renovar token

#### **Tasks Service - http://localhost:3002/api/docs**
Gestión completa de tareas:

- `GET /tasks` - Listar tareas
- `POST /tasks` - Crear tarea
- `GET /tasks/:id` - Obtener tarea
- `PATCH /tasks/:id` - Actualizar tarea
- `DELETE /tasks/:id` - Eliminar tarea
- `PATCH /tasks/:id/assign` - Asignar tarea
- `GET /tasks/stats` - Estadísticas de tareas

#### **Users Service - http://localhost:3003/api/docs**
Gestión de usuarios:

- `GET /users` - Listar usuarios
- `GET /users/:id` - Obtener usuario  
- `GET /users/search/assignable` - Buscar usuarios asignables
- `GET /users/stats` - Estadísticas de usuarios

### Autenticación

Todas las rutas (excepto registro y login) requieren autenticación con Bearer Token:

```bash
# Ejemplo de registro  
curl -X POST http://localhost:3001/auth/register \\
  -H \"Content-Type: application/json\" \\
  -d '{
    \"email\": \"usuario@ejemplo.com\",
    \"firstName\": \"Juan\",
    \"lastName\": \"Pérez\",
    \"password\": \"contraseñaSegura123\"
  }'

# Ejemplo de login
curl -X POST http://localhost:3001/auth/login \\
  -H \"Content-Type: application/json\" \\
  -d '{
    \"email\": \"usuario@ejemplo.com\",
    \"password\": \"contraseñaSegura123\"
  }'

# Uso del token en otras peticiones (ejemplo: obtener tareas)
curl -X GET http://localhost:3002/tasks \\
  -H \"Authorization: Bearer <tu-access-token>\"
```

## 🗄️ Base de Datos

### PostgreSQL
- **Usuarios**: Información de usuarios y autenticación
- **Tareas**: Gestión completa de tareas

### MongoDB
- **Logs de Auditoría**: Registro de todas las acciones en tareas

### Redis
- **Cache**: Sesiones y tokens JWT
- **Performance**: Optimización de consultas frecuentes

## 🔧 Comandos Útiles

```bash
# Ejecutar (modo desarrollo)
docker compose up --build

# Ejecutar en segundo plano
docker compose up --build -d

# Ver logs en tiempo real
docker compose logs -f

# Detener servicios
docker compose down

# Limpiar todo (si hay problemas)
docker compose down -v && docker compose up --build
```

## 🔒 Seguridad

- **JWT Tokens**: Autenticación segura con refresh tokens
- **Validación de Entrada**: Class Validator en todos los endpoints
- **CORS**: Configurado para desarrollo y producción
- **Helmet**: Headers de seguridad en API Gateway
- **Hasheo de Contraseñas**: bcryptjs con salt rounds

## 📊 Características Técnicas

### Patrones de Diseño
- **Microservicios**: Separación de responsabilidades
- **API Gateway**: Patrón de gateway para microservicios
- **Repository Pattern**: Abstracción de acceso a datos
- **DTO Pattern**: Validación y transformación de datos

### Escalabilidad
- **Horizontal**: Cada servicio puede escalarse independientemente
- **Stateless**: Servicios sin estado para fácil escalado
- **Base de Datos**: Separación de datos por responsabilidad

### Tolerancia a Fallos
- **Circuit Breaker**: Manejo de errores entre servicios
- **Timeouts**: Configurados en todas las comunicaciones
- **Graceful Degradation**: Fallos controlados

## 🧪 Pruebas

```bash
# Las pruebas se ejecutan dentro de cada servicio:
docker compose exec auth-service npm run test
docker compose exec tasks-service npm run test
```

## 🐛 Solución de Problemas

### Si algo no funciona:

```bash
# Solución universal: limpiar y reiniciar todo
docker compose down -v && docker compose up --build

# Ver qué está pasando:
docker compose logs -f

# Ver logs de un servicio específico:
docker compose logs -f api-gateway
```

### Problemas comunes:
- **Puerto ocupado**: Cerrar otros programas en puertos 3000-3003
- **Docker no responde**: Reiniciar Docker Desktop
- **Base de datos no conecta**: Esperar 30 segundos para que PostgreSQL/MongoDB inicien

## 📝 Mejoras Futuras

- [ ] Implementación de eventos con Redis/RabbitMQ
- [ ] Cache con Redis
- [ ] Monitoring con Prometheus/Grafana
- [ ] CI/CD con GitHub Actions
- [ ] Rate Limiting
- [ ] Notificaciones en tiempo real
- [ ] API versioning

## 👨‍💻 Desarrollo

Este proyecto fue desarrollado siguiendo las mejores prácticas de:
- **Clean Architecture**
- **SOLID Principles**
- **Domain Driven Design**
- **Test Driven Development**

## 📄 Licencia

MIT License - ver archivo LICENSE para más detalles.

---

**Desarrollado por**: Josué Hernández- Prueba Técnica Backend
**Tecnologías**: NestJS, PostgreSQL, MongoDB, Docker
