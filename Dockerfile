# Sử dụng Node chính thức
FROM node:18-alpine

# Tạo thư mục làm việc bên trong container
WORKDIR /src/app

# Copy các file cần thiết để cài dependencies
COPY package.json yarn.lock ./

# Cài dependencies (sử dụng yarn)
RUN yarn install --frozen-lockfile

# Copy toàn bộ code vào container
COPY . .

# Expose port
EXPOSE 3000

# Chạy app
CMD ["yarn", "start"]
