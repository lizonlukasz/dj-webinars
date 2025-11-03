# Quick Start Guide

> **📦 Package Manager**: This project uses **pnpm**. For local development, install it: `corepack enable` or `npm install -g pnpm`. Docker builds handle this automatically.

## Prerequisites
- Docker Engine 20.10+
- Docker Compose 2.0+
- pnpm (for local development only - Docker handles this automatically)

## Starting the Application

### 1. Navigate to the project directory
```bash
cd node-redis-nginx
```

### 2. Start all services
```bash
docker-compose up -d --build
```

This will build and start all 5 containers:
- ✅ PostgreSQL Database (port 5432)
- ✅ Redis Cache (port 6379)
- ✅ Node.js Backend API (internal)
- ✅ React Frontend (internal)
- ✅ Nginx Reverse Proxy (port 80, 443)
- ✅ pgAdmin (port 5050)

### 3. Check container status
```bash
docker-compose ps
```

### 4. View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f nginx
```

## Accessing the Application

### Frontend UI
Open your browser: **http://localhost**

The React application will display all products from the database.

### Backend API
- Health check: http://localhost/api/health
- Get products: http://localhost/api/products
- Get product by ID: http://localhost/api/products/1

### Database Management (pgAdmin)
1. Open: **http://localhost:5050**
2. Login:
   - Email: `admin@example.com`
   - Password: `pgadmin_secret_pass_456` (from secrets/pgadmin_password.txt)
3. Server is pre-configured as "PostgreSQL - Products DB"

## Testing the API

### Get all products
```bash
curl http://localhost/api/products
```

### Get specific product
```bash
curl http://localhost/api/products/1
```

### Create new product
```bash
curl -X POST http://localhost/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "description": "A test product",
    "price": 99.99,
    "stock": 10,
    "category": "Test"
  }'
```

### Update product
```bash
curl -X PUT http://localhost/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{
    "stock": 100
  }'
```

### Delete product
```bash
curl -X DELETE http://localhost/api/products/16
```

## Stopping the Application

### Stop all services
```bash
docker-compose down
```

### Stop and remove volumes (clean slate)
```bash
docker-compose down -v
```

## Troubleshooting

### Services not starting
Check logs for specific service:
```bash
docker-compose logs backend
docker-compose logs postgres
```

### Database connection issues
Ensure PostgreSQL is healthy:
```bash
docker-compose exec postgres psql -U admin -d productsdb -c "SELECT 1;"
```

### Redis connection issues
Test Redis connection:
```bash
docker-compose exec redis redis-cli ping
```

### Clear cache
```bash
docker-compose exec redis redis-cli FLUSHALL
```

### Restart specific service
```bash
docker-compose restart backend
```

### Rebuild containers
```bash
docker-compose up -d --build --force-recreate
```

## Network Architecture

```
                                    ┌─────────────┐
                                    │   Browser   │
                                    └──────┬──────┘
                                           │
                                    Port 80/443
                                           │
                      ┌────────────────────▼────────────────────┐
                      │         Nginx (Reverse Proxy)           │
                      │    - Routes /api/* to backend           │
                      │    - Routes /* to frontend              │
                      └─────────┬───────────────┬───────────────┘
                                │               │
                         /api/* │               │ /*
                                │               │
                    ┌───────────▼────┐    ┌────▼──────────┐
                    │  Backend API   │    │   Frontend    │
                    │   (Node.js)    │    │    (React)    │
                    │   Port 3000    │    │   Port 80     │
                    └────┬──────┬────┘    └───────────────┘
                         │      │
              PostgreSQL │      │ Redis
                         │      │
              ┌──────────▼──┐ ┌─▼──────────┐
              │  PostgreSQL │ │   Redis    │
              │  Port 5432  │ │  Port 6379 │
              └─────────────┘ └────────────┘
                     │
                     │ Port 5050
                     │
              ┌──────▼────────┐
              │    pgAdmin    │
              └───────────────┘
```

## Security Notes

- ✅ All passwords stored in `secrets/` directory
- ✅ Secrets mounted as Docker secrets (not env vars)
- ✅ Networks segregated (frontend, backend, management)
- ✅ Non-root users in containers
- ✅ Health checks configured
- ✅ Resource limits applied
- ✅ Security headers configured in Nginx

## Environment Variables

Main configuration in `.env`:
```
PGADMIN_DEFAULT_EMAIL=admin@example.com
```

Secrets in `secrets/` directory:
- `postgres_password.txt`
- `pgadmin_password.txt`
- `redis_password.txt`

## Development vs Production

Current setup is production-ready with:
- Multi-stage Docker builds
- Optimized images (Alpine Linux)
- Health checks
- Resource limits
- Security best practices

For development, you can run services individually:
```bash
# Backend development
cd backend && pnpm install && pnpm run dev

# Frontend development
cd frontend && pnpm install && pnpm run dev
```

## Next Steps

1. Customize the frontend design
2. Add user authentication
3. Implement HTTPS with SSL certificates
4. Add monitoring (Prometheus/Grafana)
5. Set up CI/CD pipeline
6. Configure database backups
7. Add rate limiting
8. Implement logging aggregation

## Support

For issues or questions, check:
- Container logs: `docker-compose logs -f`
- Health endpoints: http://localhost/health
- pgAdmin: http://localhost:5050

Happy coding! 🚀

