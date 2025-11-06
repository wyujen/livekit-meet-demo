# Stage 1: Build the Angular application
FROM node:18 AS builder
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the project files and build the app
COPY . .
RUN npm run build:csr  # <-- 使用你既有的 build 指令

# Stage 2: Serve the application using Nginx
FROM nginx:alpine

# Install gettext package to provide envsubst command
RUN apk add --no-cache gettext

# Remove the default content in the Nginx html folder
RUN rm -rf /usr/share/nginx/html/*

# Copy custom Nginx configuration file
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy Angular build output (including env.template.js) to Nginx html folder
COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html

# Ensure the assets directory exists, so env.js can be created there
RUN mkdir -p /usr/share/nginx/html/assets

# Modify: Run envsubst to replace environment variables and generate env.js, then start Nginx
CMD ["/bin/sh", "-c", "envsubst < /usr/share/nginx/html/env.template.js > /usr/share/nginx/html/assets/env.js && exec nginx -g 'daemon off;'"]

# Expose HTTP port
EXPOSE 80



# Stage 1: Build Angular
# FROM node:18 AS builder
# WORKDIR /app
# COPY package*.json ./
# RUN npm install
# COPY . .
# RUN npm run build:csr  

# # Stage 2: Serve with Nginx
# FROM nginx:alpine
# RUN rm -rf /usr/share/nginx/html/*
# COPY nginx.conf /etc/nginx/conf.d/default.conf
# COPY --from=builder /app/dist/frontend/browser /usr/share/nginx/html
# EXPOSE 80
# CMD ["nginx", "-g", "daemon off;"]
