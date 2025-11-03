# Deployment Checklist

## Pre-Deployment

### 1. Environment Setup
- [ ] Docker Engine 20.10+ installed
- [ ] Docker Compose 2.0+ installed
- [ ] Sufficient disk space (at least 2GB)
- [ ] Required ports available: 80, 443, 5050, 5432, 6379

### 2. Configuration
- [ ] Review `.env` file settings
- [ ] Update `PGADMIN_DEFAULT_EMAIL` if needed
- [ ] Verify secrets in `secrets/` directory
- [ ] Change default passwords in production

### 3. Security
- [ ] Update all passwords in `secrets/` directory
- [ ] Review network configuration
- [ ] Check firewall rules
- [ ] Enable HTTPS/SSL (production)
- [ ] Review Nginx security headers

### 4. Resources
- [ ] Set appropriate memory limits in docker-compose.yml
- [ ] Configure CPU limits if needed
- [ ] Review database connection pool sizes
- [ ] Set Redis memory limits

## Deployment Steps

### 1. Build Images
```bash
cd node-redis-nginx
docker-compose build
```

### 2. Start Services
```bash
docker-compose up -d
```

### 3. Verify Services
```bash
# Check all containers are running
docker-compose ps

# Check health status
docker-compose exec backend wget -qO- http://localhost:3000/health
```

### 4. Test Application
```bash
# Frontend
curl http://localhost/

# API
curl http://localhost/api/products

# Health check
curl http://localhost/health
```

### 5. Verify Database
```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U admin -d productsdb -c "SELECT COUNT(*) FROM products;"
```

### 6. Verify Cache
```bash
# Test Redis
docker-compose exec redis redis-cli ping
```

## Post-Deployment

### 1. Monitoring
- [ ] Check container logs: `docker-compose logs -f`
- [ ] Monitor resource usage: `docker stats`
- [ ] Verify health endpoints
- [ ] Test API endpoints

### 2. Backup Setup
- [ ] Configure automatic database backups
- [ ] Set up volume backup schedule
- [ ] Test restore procedure
- [ ] Document backup/restore process

### 3. Documentation
- [ ] Document deployment process
- [ ] Update API documentation
- [ ] Document troubleshooting steps
- [ ] Create runbook for operations

### 4. Access Control
- [ ] Restrict pgAdmin access
- [ ] Configure firewall rules
- [ ] Set up VPN if needed
- [ ] Review user permissions

## Production-Specific

### 1. HTTPS Configuration
```nginx
# In nginx/nginx.conf, enable HTTPS section
server {
    listen 443 ssl http2;
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    # ... rest of config
}
```

### 2. Database Tuning
```yaml
# In docker-compose.yml, add PostgreSQL tuning
postgres:
  command:
    - -c
    - max_connections=200
    - -c
    - shared_buffers=256MB
```

### 3. Rate Limiting
```nginx
# Add to nginx.conf
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
location /api/ {
    limit_req zone=api burst=20;
}
```

### 4. Logging
```yaml
# Configure log drivers in docker-compose.yml
services:
  backend:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

## Rollback Procedure

### 1. Quick Rollback
```bash
# Stop current deployment
docker-compose down

# Switch to previous version
git checkout <previous-commit>

# Redeploy
docker-compose up -d --build
```

### 2. Database Rollback
```bash
# Restore from backup
docker-compose exec -T postgres psql -U admin productsdb < backup.sql
```

### 3. Clear Cache
```bash
# Flush Redis
docker-compose exec redis redis-cli FLUSHALL
```

## Health Check URLs

- Frontend: http://localhost/
- Backend API: http://localhost/api/health
- Nginx: http://localhost/health
- pgAdmin: http://localhost:5050

## Common Issues

### Container fails to start
1. Check logs: `docker-compose logs [service]`
2. Verify port availability
3. Check secrets exist
4. Restart: `docker-compose restart [service]`

### Database connection issues
1. Check PostgreSQL health: `docker-compose ps postgres`
2. Verify credentials in secrets
3. Check network: `docker network ls`
4. Review connection pool settings

### High memory usage
1. Check stats: `docker stats`
2. Review memory limits in docker-compose.yml
3. Check for memory leaks in application
4. Restart affected container

### Slow API responses
1. Check Redis cache hit rate
2. Review database query performance
3. Check network latency
4. Review application logs

## Monitoring Commands

```bash
# View all container status
docker-compose ps

# View resource usage
docker stats

# Follow logs
docker-compose logs -f

# Check specific service
docker-compose logs -f backend

# Execute commands in containers
docker-compose exec backend sh
docker-compose exec postgres psql -U admin -d productsdb

# View networks
docker network ls
docker network inspect node-redis-nginx_backend

# View volumes
docker volume ls
docker volume inspect node-redis-nginx_postgres-data
```

## Performance Tuning

### Backend
- [ ] Adjust connection pool size
- [ ] Configure Redis cache TTL
- [ ] Enable compression
- [ ] Optimize database queries

### Frontend
- [ ] Enable CDN
- [ ] Optimize images
- [ ] Configure caching headers
- [ ] Minify assets

### Database
- [ ] Add indexes on frequently queried columns
- [ ] Configure connection pooling
- [ ] Regular VACUUM and ANALYZE
- [ ] Monitor slow queries

### Nginx
- [ ] Configure worker processes
- [ ] Adjust buffer sizes
- [ ] Enable caching
- [ ] Configure compression

## Scaling

### Horizontal Scaling
```bash
# Scale backend to 3 instances
docker-compose up -d --scale backend=3

# Nginx will automatically load balance
```

### Vertical Scaling
```yaml
# Increase container resources
backend:
  deploy:
    resources:
      limits:
        cpus: '2'
        memory: 1G
```

## Maintenance

### Regular Tasks
- [ ] Review logs weekly
- [ ] Monitor disk usage
- [ ] Check for security updates
- [ ] Review application metrics
- [ ] Test backup/restore procedures

### Monthly Tasks
- [ ] Update Docker images
- [ ] Review and update dependencies
- [ ] Performance analysis
- [ ] Security audit
- [ ] Capacity planning

### Quarterly Tasks
- [ ] Disaster recovery drill
- [ ] Architecture review
- [ ] Cost optimization
- [ ] Documentation update

## Success Criteria

✅ All containers running and healthy
✅ Frontend accessible at http://localhost
✅ API responding at http://localhost/api/products
✅ Database contains seed data
✅ Redis caching working
✅ pgAdmin accessible
✅ Health checks passing
✅ Logs show no errors
✅ Performance acceptable

## Support Contacts

- Infrastructure Issues: [Infrastructure Team]
- Application Issues: [Development Team]
- Database Issues: [DBA Team]
- Security Issues: [Security Team]

## Documentation Links

- [README.md](README.md) - Project overview
- [QUICK_START.md](QUICK_START.md) - Getting started guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture
- Docker Compose: https://docs.docker.com/compose/
- PostgreSQL: https://www.postgresql.org/docs/
- Redis: https://redis.io/docs/
- Nginx: https://nginx.org/en/docs/

