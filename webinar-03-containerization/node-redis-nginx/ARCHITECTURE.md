# System Architecture

## Overview

This is a full-stack containerized application with 5 Docker containers orchestrated by Docker Compose. The application demonstrates modern web development best practices including microservices architecture, reverse proxy, caching, and proper secrets management.

## Technology Stack

### Frontend
- **React 18** - Modern UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool
- **CSS3** - Custom styling with modern design

### Backend
- **Node.js 20** - JavaScript runtime
- **Express 4** - Web framework
- **PostgreSQL Client (pg)** - Database driver
- **Redis Client** - Cache driver

### Infrastructure
- **PostgreSQL 17** - Relational database
- **Redis 8** - In-memory cache
- **Nginx 1.25** - Reverse proxy and load balancer
- **pgAdmin 4** - Database management UI
- **Docker & Docker Compose** - Containerization

## Container Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Docker Compose                          │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Nginx      │  │   Frontend   │  │   Backend    │         │
│  │  (Proxy)     │◄─┤   (React)    │  │  (Node.js)   │         │
│  │  Port: 80    │  │  Port: 80    │  │  Port: 3000  │         │
│  └──────┬───────┘  └──────────────┘  └───┬────┬─────┘         │
│         │                                 │    │               │
│         │                                 │    │               │
│         └─────────────────────────────────┘    │               │
│                                                │               │
│  ┌──────────────┐  ┌──────────────┐  ┌────────▼──────┐       │
│  │   pgAdmin    │  │  PostgreSQL  │◄─┤     Redis     │       │
│  │  Port: 5050  │◄─┤  Port: 5432  │  │  Port: 6379   │       │
│  └──────────────┘  └──────────────┘  └───────────────┘       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Network Topology

### Frontend Network
- **nginx** (reverse proxy)
- **frontend** (React app)

### Backend Network
- **nginx** (reverse proxy)
- **backend** (Node.js API)
- **postgres** (database)
- **redis** (cache)

### Management Network
- **pgadmin** (database GUI)
- **postgres** (database)

## Directory Structure

```
node-redis-nginx/
├── docker-compose.yml          # Main orchestration file
├── .env                        # Environment variables
├── .gitignore                  # Git ignore rules
├── README.md                   # Project documentation
├── QUICK_START.md             # Getting started guide
├── ARCHITECTURE.md            # This file
│
├── secrets/                    # Docker secrets (not in git)
│   ├── postgres_password.txt
│   ├── pgadmin_password.txt
│   └── redis_password.txt
│
├── postgres/                   # Database initialization
│   └── init.sql               # Schema + seed data
│
├── pgadmin/                   # Database GUI config
│   └── servers.json           # Pre-configured servers
│
├── backend/                   # Node.js API service
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── pnpm-lock.yaml
│   └── src/
│       ├── index.js           # Main entry point
│       ├── config/
│       │   ├── database.js    # PostgreSQL connection
│       │   └── redis.js       # Redis connection
│       ├── routes/
│       │   └── products.js    # API routes
│       ├── services/
│       │   └── productService.js  # Business logic
│       └── middleware/
│           └── errorHandler.js    # Error handling
│
├── frontend/                  # React application
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── index.html
│   ├── nginx.conf             # Internal nginx config
│   └── src/
│       ├── main.tsx           # Entry point
│       ├── App.tsx            # Main component
│       ├── App.css            # Global styles
│       ├── types/
│       │   └── index.ts       # TypeScript types
│       ├── services/
│       │   └── api.ts         # API client
│       └── components/
│           ├── ProductList.tsx
│           └── ProductCard.tsx
│
└── nginx/                     # Reverse proxy
    ├── Dockerfile
    ├── nginx.conf             # Main nginx config
    └── html/
        ├── 404.html           # Custom 404 page
        └── 50x.html           # Custom error page
```

## Data Flow

### Request Flow (GET /api/products)

```
1. Browser → Nginx (port 80)
2. Nginx → Backend API (internal, port 3000)
3. Backend → Redis (check cache)
   ├─ Cache HIT → Return cached data
   └─ Cache MISS → Query PostgreSQL
4. PostgreSQL → Backend (query results)
5. Backend → Redis (cache results)
6. Backend → Nginx (JSON response)
7. Nginx → Browser (JSON response)
```

### Frontend Serving Flow

```
1. Browser → Nginx (port 80)
2. Nginx → Frontend Container (port 80)
3. Frontend → Browser (static HTML/CSS/JS)
4. JavaScript → Nginx /api/* (API calls)
5. Nginx → Backend API
```

## Security Features

### Secrets Management
- ✅ All passwords stored in `secrets/` directory
- ✅ Docker secrets mounted at runtime
- ✅ No hardcoded credentials
- ✅ Secrets excluded from git

### Network Security
- ✅ Network segmentation (frontend, backend, management)
- ✅ Internal services not exposed to host
- ✅ Only Nginx and pgAdmin exposed externally

### Container Security
- ✅ Non-root users in containers
- ✅ Multi-stage builds for minimal images
- ✅ Alpine Linux base images
- ✅ Read-only mounts where possible

### Application Security
- ✅ Helmet.js security headers
- ✅ CORS configuration
- ✅ Input validation
- ✅ SQL parameterized queries (no injection)
- ✅ Nginx security headers

### Resource Management
- ✅ Memory limits configured
- ✅ Health checks implemented
- ✅ Graceful shutdown handling
- ✅ Connection pooling

## API Endpoints

### Health & Status
- `GET /health` - Overall health check
- `GET /api/health` - Backend health check

### Products API
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/category/:category` - Filter by category

## Database Schema

### Products Table
```sql
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INTEGER DEFAULT 0,
    category VARCHAR(100),
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Features
- Auto-incrementing ID
- Price validation (>= 0)
- Stock validation (>= 0)
- Automatic timestamp updates
- Category indexing for performance
- Trigger for updated_at column

## Caching Strategy

### Redis Cache Keys
- `products:all` - All products list
- `product:{id}` - Individual product
- `products:category:{category}` - Products by category

### Cache Configuration
- **TTL**: 5 minutes (300 seconds)
- **Strategy**: Cache-aside pattern
- **Invalidation**: On create/update/delete operations

### Cache Flow
1. Check Redis for cached data
2. If found (HIT), return immediately
3. If not found (MISS), query PostgreSQL
4. Store result in Redis with TTL
5. Return data to client

## Health Checks

### Container Health Checks
```yaml
Backend:  HTTP GET /health every 30s
Frontend: wget localhost every 30s
Nginx:    wget /health every 30s
Postgres: pg_isready every 10s
Redis:    redis-cli ping every 10s
```

### Health Check Response
```json
{
  "status": "healthy",
  "timestamp": "2025-11-03T12:00:00.000Z",
  "uptime": 3600,
  "services": {
    "database": {
      "healthy": true,
      "message": "Database connection is healthy"
    },
    "redis": {
      "healthy": true,
      "message": "Redis connection is healthy"
    }
  }
}
```

## Performance Optimizations

### Frontend
- Vite for fast builds
- Code splitting
- Lazy loading images
- Gzip compression
- Static asset caching (1 year)
- No-cache for index.html

### Backend
- Connection pooling (max 20)
- Redis caching
- Async/await patterns
- Compression middleware
- Request logging

### Database
- Indexes on frequently queried columns
- Connection pooling
- Prepared statements
- Efficient queries

### Nginx
- Gzip compression
- Static file caching
- Proxy buffering
- Connection keep-alive
- Load balancing ready

## Monitoring & Logging

### Container Logs
```bash
docker-compose logs -f [service]
```

### Log Locations
- Nginx: `/var/log/nginx/access.log`, `/var/log/nginx/error.log`
- Backend: stdout/stderr
- PostgreSQL: stdout/stderr
- Redis: stdout/stderr

### Metrics Available
- Container health status
- Response times (logged)
- Database query performance
- Cache hit/miss ratios
- Resource usage (CPU, memory)

## Scalability Considerations

### Current Setup (Single Instance)
- Good for development and small production
- Handles ~1000 concurrent users
- Single point of failure

### Horizontal Scaling Options
1. **Backend**: Scale to multiple instances behind Nginx
2. **Frontend**: CDN + multiple containers
3. **Database**: Read replicas for scaling reads
4. **Redis**: Redis Cluster or Sentinel for HA
5. **Nginx**: Multiple instances with load balancer

### Example Scaling
```yaml
# Scale backend to 3 instances
docker-compose up -d --scale backend=3
```

## Backup & Recovery

### Database Backup
```bash
# Backup
docker-compose exec postgres pg_dump -U admin productsdb > backup.sql

# Restore
docker-compose exec -T postgres psql -U admin productsdb < backup.sql
```

### Redis Backup
- Redis persistence enabled (RDB snapshots)
- Data stored in docker volume

### Volume Backup
```bash
docker run --rm -v node-redis-nginx_postgres-data:/data \
  -v $(pwd):/backup alpine tar czf /backup/postgres-backup.tar.gz /data
```

## Troubleshooting Guide

### Container won't start
1. Check logs: `docker-compose logs [service]`
2. Check ports availability
3. Verify secrets exist
4. Check disk space

### Database connection failed
1. Verify PostgreSQL is healthy
2. Check network connectivity
3. Verify credentials in secrets
4. Check connection pool settings

### Redis connection failed
1. Check Redis container status
2. Verify password in secrets
3. Test connection: `docker-compose exec redis redis-cli ping`

### Nginx 502 Bad Gateway
1. Check backend is running
2. Verify backend health endpoint
3. Check backend logs
4. Restart backend: `docker-compose restart backend`

## Best Practices Implemented

✅ **Docker Best Practices**
- Multi-stage builds
- Minimal base images
- .dockerignore files
- Health checks
- Non-root users

✅ **Security Best Practices**
- Docker secrets
- Network isolation
- No hardcoded credentials
- Security headers
- Input validation

✅ **Development Best Practices**
- TypeScript for type safety
- Error handling
- Logging
- Code organization
- Documentation

✅ **DevOps Best Practices**
- Infrastructure as Code
- Version pinning
- Graceful shutdown
- Health checks
- Resource limits

## Future Enhancements

1. **CI/CD Pipeline**
   - Automated testing
   - Docker image scanning
   - Automated deployment

2. **Monitoring**
   - Prometheus metrics
   - Grafana dashboards
   - Alert manager

3. **Security**
   - HTTPS/SSL certificates
   - Rate limiting
   - API authentication
   - OWASP security headers

4. **Features**
   - User authentication
   - Shopping cart
   - Payment integration
   - Search functionality
   - Image upload

5. **Infrastructure**
   - Kubernetes deployment
   - Multi-region setup
   - CDN integration
   - Database replication

## Contributing

When contributing to this project:
1. Follow existing code style
2. Add tests for new features
3. Update documentation
4. Use semantic commit messages
5. Create pull requests for review

## License

MIT License - See LICENSE file for details

