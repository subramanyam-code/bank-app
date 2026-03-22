# Docker Setup for Bank App

This guide explains how to run the Bank App using Docker.

## Project Structure

```
bank-app/
├── backend/
│   ├── Dockerfile              # Backend Node.js app
│   ├── src/
│   ├── package.json
│   └── ...
├── front-end/
│   ├── Dockerfile              # Frontend React app
│   ├── nginx.conf              # Nginx config for serving frontend
│   ├── src/
│   ├── package.json
│   └── ...
├── docker-compose.yml          # Orchestrate all services
├── dockerfile                  # Main reference file
└── .env.example                # Environment variables template
```

## Prerequisites

- Docker (version 20.10 or higher)
- Docker Compose (version 1.29 or higher)

## Quick Start

### 1. Clone Environment Variables

```bash
cp .env.example .env
```

Update `.env` with your Supabase credentials:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
JWT_SECRET=your_jwt_secret
```

### 2. Build and Run with Docker Compose

```bash
# Build all services
docker-compose build

# Start all services
docker-compose up

# Start in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### 3. Access the Application

- **Frontend**: http://localhost (Nginx on port 80)
- **Backend API**: http://localhost:3001
- **Database**: localhost:5432 (if using local Supabase)

## Individual Service Building

### Build Backend Only

```bash
docker build -f backend/Dockerfile -t bank-app-backend:latest .
docker run -p 3001:3001 --env-file .env bank-app-backend:latest
```

### Build Frontend Only

```bash
docker build -f front-end/Dockerfile -t bank-app-frontend:latest .
docker run -p 80:80 bank-app-frontend:latest
```

## Services

### Backend Service
- **Port**: 3001
- **Build**: Node.js 18 Alpine
- **Framework**: Express.js with TypeScript
- **Health Check**: Every 30s
- **Restart**: Unless stopped

### Frontend Service
- **Port**: 80
- **Build**: Nginx Alpine
- **Framework**: React with Vite
- **Health Check**: Every 30s
- **Restart**: Unless stopped

### Supabase (Optional)
- **Port**: 5432
- **Database**: PostgreSQL 15
- **Persistence**: Docker volume `supabase_data`

## Network

All services communicate via the `bank-network` bridge network. The frontend can access the backend at `http://backend:3001/api/`.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| SUPABASE_URL | - | Supabase project URL |
| SUPABASE_ANON_KEY | - | Supabase anonymous key |
| JWT_SECRET | supersecretbankappjwttoken2026 | JWT signing secret |
| NODE_ENV | production | Node environment |
| POSTGRES_PASSWORD | postgres | Database password |

## Troubleshooting

### Ports Already in Use
```bash
# Change ports in docker-compose.yml
# Example: "8080:80" for frontend, "3001:3001" for backend
docker-compose down
docker-compose up
```

### Database Connection Issues
```bash
# Check if Supabase service is running
docker-compose logs supabase

# Test backend connectivity
curl http://localhost:3001
```

### Frontend Not Loading
```bash
# Check Nginx logs
docker-compose logs frontend

# Check if backend is accessible from frontend
docker-compose exec frontend wget -O- http://backend:3001
```

## Production Optimization

### Image Size Reduction
- Backend uses multi-stage build (eliminates build dependencies)
- Frontend uses Nginx Alpine (lightweight server)
- Uses `.dockerignore` to exclude unnecessary files

### Security Improvements
- Non-root user (consider adding to Dockerfiles)
- Health checks for all services
- Environment variable management
- Network isolation with custom bridge network

### Monitoring
```bash
# View container stats
docker stats

# Check container health
docker-compose ps

# View service logs
docker-compose logs --tail=50 -f
```

## Deployment

### Docker Hub

```bash
# Tag images
docker tag bank-app-backend:latest yourusername/bank-app-backend:latest
docker tag bank-app-frontend:latest yourusername/bank-app-frontend:latest

# Push to Docker Hub
docker push yourusername/bank-app-backend:latest
docker push yourusername/bank-app-frontend:latest
```

### Kubernetes Deployment

See `kubernetes/` directory for Helm charts and manifests.

## Database Schema

The application expects these tables in Supabase:
- `users` - User accounts
- `accounts` - Bank accounts
- `transactions` - Transaction history

Run the SQL schema creation script in your Supabase dashboard before running the app.

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Nginx Documentation](https://nginx.org/en/docs/)
- [Node.js Docker Best Practices](https://nodejs.org/en/docs/guides/nodejs-docker-webapp/)
