# Full-Stack Docker Application

A complete containerized application with Node.js backend, PostgreSQL database, Redis cache, React frontend, and Nginx reverse proxy.

> **📦 Package Manager**: This project uses **pnpm** instead of npm. See [README_PNPM.md](README_PNPM.md) for quick setup or [PNPM_GUIDE.md](PNPM_GUIDE.md) for detailed documentation.

## Architecture

- **Frontend**: React + TypeScript UI served by Nginx
- **Backend**: Node.js + Express API
- **Database**: PostgreSQL with initial migration
- **Cache**: Redis for caching
- **Admin**: pgAdmin for database management
- **Proxy**: Nginx for routing and serving static files

## Services

| Service | Port | Description |
|---------|------|-------------|
| Nginx | 80, 443 | Reverse proxy and frontend serving |
| Backend API | Internal (via Nginx) | RESTful API |
| PostgreSQL | 5432 | Database |
| Redis | 6379 | Cache |
| pgAdmin | 5050 | Database management UI |

## Directory Structure

```
node-redis-nginx/
├── backend/          # Node.js backend service
├── frontend/         # React frontend application
├── nginx/            # Nginx configuration
├── postgres/         # Database initialization scripts
├── pgadmin/          # pgAdmin configuration
├── secrets/          # Sensitive credentials (not in git)
├── docker-compose.yml
└── .env              # Environment variables
```

## Getting Started

### Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+

### Setup

1. Clone the repository and navigate to this directory:
   ```bash
   cd node-redis-nginx
   ```

2. Ensure secrets are in place (already created in `secrets/` directory):
   - `postgres_password.txt`
   - `pgadmin_password.txt`
   - `redis_password.txt`

3. Review and update `.env` file if needed.

### Running the Application

Start all services:
```bash
docker-compose up -d
```

Build and start (if changes were made):
```bash
docker-compose up -d --build
```

View logs:
```bash
docker-compose logs -f
```

Stop all services:
```bash
docker-compose down
```

Stop and remove volumes (clean slate):
```bash
docker-compose down -v
```

## Accessing Services

- **Frontend Application**: http://localhost
- **Backend API**: http://localhost/api
- **API Health Check**: http://localhost/api/health
- **pgAdmin**: http://localhost:5050
  - Email: admin@example.com
  - Password: (from secrets/pgadmin_password.txt)

## API Endpoints

- `GET /health` - Health check
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create new product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product

## Database

The PostgreSQL database is automatically initialized with a `products` table on first startup.

### Schema

```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Development

### Backend Development

```bash
cd backend
pnpm install
pnpm run dev
```

### Frontend Development

```bash
cd frontend
pnpm install
pnpm run dev
```

## Security Notes

- All sensitive credentials are stored in the `secrets/` directory
- Secrets are mounted as Docker secrets (not environment variables)
- The `secrets/` directory is excluded from git via `.gitignore`
- Networks are segregated (frontend, backend, management)

## Networks

- **frontend**: Nginx and React frontend
- **backend**: API, PostgreSQL, Redis
- **management**: PostgreSQL and pgAdmin

## Troubleshooting

### Check service health
```bash
docker-compose ps
```

### View specific service logs
```bash
docker-compose logs -f backend
docker-compose logs -f postgres
```

### Restart a specific service
```bash
docker-compose restart backend
```

### Access PostgreSQL directly
```bash
docker-compose exec postgres psql -U admin -d productsdb
```

### Access Redis CLI
```bash
docker-compose exec redis redis-cli
AUTH <password-from-secrets>
```

## License

MIT

