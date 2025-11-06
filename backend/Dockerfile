# First stage: build
FROM node:18-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Second stage: only runtime
FROM node:18-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

CMD ["node", "dist/main"]

## 舊版 Dockerfile 範例 
## 單一階段的打包方式 產出的image 會比較大
# # 使用 Node 18 為基底映像
# FROM node:18-alpine

# # 設定工作目錄
# WORKDIR /app

# # 複製專案檔案
# COPY package*.json ./
# COPY tsconfig*.json ./
# COPY ./src ./src
# COPY nest-cli.json ./

# # 安裝依賴
# RUN npm install

# # 編譯 NestJS 專案
# RUN npm run build

# # 開啟 3000 port
# EXPOSE 3000

# # 啟動應用程式
# CMD ["node", "dist/main"]
