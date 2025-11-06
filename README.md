# 📡 LiveKit Meet Demo

這是一個整合了 **Angular 前端** 與 **NestJS 對後端** 的視訊聊天室專案，結合 [LiveKit](https://livekit.io) 提供即時影音功能。專案支援本地開發與 Docker Compose 快速部署。

---

## 🧰 環境需求

- Node.js v18+
- npm
- Docker Desktop（含 Compose v2）

---

## 🚀 專案初始化

請分別安裝前端與後端的依賴套件。

### ✅ 前端安裝（Angular）

```bash
cd frontend
npm install
```

### ✅ 後端安裝（NestJS）

```bash
cd backend
npm install
```

---

## 🖥️ 本地開發啟動

### ✅ 啟動後端伺服器（NestJS）

```bash
cd backend
npm run start
```

預設會啟動在 `http://localhost:3000`  
Swagger文件位於：`http://localhost:3000/api-docs`

---

### ✅ 啟動前端開發環境（Angular）

```bash
cd frontend
npm run start
```

預設會啟動在 `http://localhost:4200`

---
# 📦 Docker 部署說明 - Livekit 專案

本專案分為前端（Angular 17 CSR）與後端（NestJS），皆已包裝為 Docker image，可透過 `docker-compose` 部署與測試。

---

## 📁 專案結構

```
livekit-meet-demo/
├── frontend/                # Angular 17  前端專案
│   ├── Dockerfile
│   └── docker-compose.yml   # 用來 build image
├── backend/                 # NestJS API 後端專案
│   ├── Dockerfile
│   ├── docker-compose.yml   # 用來 build image
│   └── .env                 # 環境變數設定
├── docker-compose.yml       # 整合部署所有服務
```

---

## 🚀 建立並推送後端 image

```bash
cd backend
docker compose build
docker tag wyujen/livekit-backend:1.0.0 wyujen/livekit-backend:latest
docker push wyujen/livekit-backend:1.0.0
docker push wyujen/livekit-backend:latest
```

---

## ⚙️ 後端 `.env` 設定範例

`backend/.env`：

```env
SERVER_PORT=3000
LIVEKIT_API_KEY=API123
LIVEKIT_API_SECRET=api456
LIVEKIT_HOST=https://test.livekit.cloud
```

整合部署時會自動掛載進容器。

---

## 🚀 建立並推送前端 image
需先 open <script src="assets/env.js"></script> 在 index.html
```bash
cd frontend
docker compose build
docker tag wyujen/livekit-frontend:1.0.0 wyujen/livekit-frontend:latest
docker push wyujen/livekit-frontend:1.0.0
docker push wyujen/livekit-frontend:latest
```

---

## 🧩 整合部署（主目錄）

從專案根目錄啟動整合服務：

```bash
cd livekit-meet-demo
docker compose up -d
```

啟動後：

- 🔗 前端： http://localhost:4200  
- 🔗 後端： http://localhost:3000

---

## 🛠 常用指令

| 指令                        | 功能                         |
|-----------------------------|------------------------------|
| `docker compose build`      | 建立所有服務 image           |
| `docker compose up -d`      | 背景啟動服務                 |
| `docker compose logs -f`    | 查看實時 log（ctrl+c 結束） |
| `docker compose down`       | 停止並移除容器              |

---

## ☁️ 部署機操作步驟

```yml
### config.yaml
version: '3.9'

services:
  backend:
    image: wyujen/livekit-backend:latest
    container_name: livekit-backend
    ports:
      - '3000:3000'
    env_file:
      - .env  
    networks:
      - livekit-network
    restart: unless-stopped

  frontend:
    image: wyujen/livekit-frontend:latest
    container_name: livekit-frontend
    ports:
      - '4200:80'
    networks:
      - livekit-network
    restart: unless-stopped
    depends_on:
      - backend

networks:
  livekit-network:
    driver: bridge

```

```env
### .env
SERVER_PORT=3000
LIVEKIT_API_KEY=API123
LIVEKIT_API_SECRET=api456
LIVEKIT_HOST=https://test.livekit.cloud

```



```bash
docker compose up -d
```

---
