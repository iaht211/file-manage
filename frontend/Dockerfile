# Dockerfile frontend React/Vite

FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:1.27-alpine

# Copy build React vào thư mục mặc định của Nginx.
COPY --from=build /app/dist /usr/share/nginx/html

# Config Nginx sẽ được mount từ docker-compose vào /etc/nginx/conf.d/default.conf.

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
