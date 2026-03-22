# Main Dockerfile for the Bank App
# This is a multi-service build. Use docker-compose.yml for orchestration.
# 
# For individual services:
# - Backend: backend/Dockerfile
# - Frontend: front-end/Dockerfile
#
# To build with Docker Compose:
# docker-compose up --build
#
# To build individual images:
# docker build -f backend/Dockerfile -t bank-app-backend .
# docker build -f front-end/Dockerfile -t bank-app-frontend .

# See docker-compose.yml for the complete setup
