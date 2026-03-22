# Frontend Dockerfile for Bank App
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY front-end/package*.json ./

# Install dependencies
RUN npm install

# Copy source code and config files
COPY front-end/src ./src
COPY front-end/public ./public
COPY front-end/tsconfig*.json ./
COPY front-end/vite.config.ts ./
COPY front-end/tailwind.config.ts ./
COPY front-end/postcss.config.js ./
COPY front-end/eslint.config.js ./
COPY front-end/components.json ./
COPY front-end/index.html ./

# Build the app
RUN npm run build

# Production stage using Nginx
FROM nginx:alpine

# Copy nginx config
RUN rm -rf /etc/nginx/conf.d/*
COPY front-end/nginx.conf /etc/nginx/conf.d/default.conf

# Copy built application from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]