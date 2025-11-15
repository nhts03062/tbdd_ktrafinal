# Backend Server - Habit Tracker API

Server Express với SQLite database thật cung cấp API để quản lý thói quen.

## Cài đặt

```bash
npm install
```

## Chạy Server

```bash
npm start
```

Server sẽ chạy tại `http://localhost:5000`

Database SQLite sẽ được tạo tự động tại `server/habits.db` khi lần đầu chạy server.

## Database Schema

Bảng `habits`:

- `id`: INTEGER PRIMARY KEY AUTOINCREMENT
- `name`: TEXT NOT NULL
- `description`: TEXT
- `active`: INTEGER DEFAULT 1
- `created_at`: INTEGER (Unix timestamp)

## API Endpoints

### GET /api/habits

Trả về danh sách thói quen mẫu từ database (chỉ active habits) - **Theo yêu cầu Câu 9**.

**Response:**

```json
[
  {
    "name": "Tập thể dục 30 phút",
    "title": "Tập thể dục 30 phút",
    "description": "Tập thể dục mỗi ngày để giữ sức khỏe",
    "active": 1
  }
]
```

**Lưu ý:** API trả về cả `name` và `title` để frontend có thể map dữ liệu dễ dàng (theo yêu cầu đề bài: map `name/title` -> `title`).

### GET /api/habits/all

Trả về tất cả thói quen (bao gồm cả inactive) - **Bonus endpoint**.

### POST /api/habits

Tạo thói quen mới - **Bonus endpoint**.

**Request Body:**

```json
{
  "name": "Tên thói quen",
  "description": "Mô tả (optional)",
  "active": 1
}
```

### PUT /api/habits/:id

Cập nhật thói quen - **Bonus endpoint**.

### DELETE /api/habits/:id

Xóa thói quen - **Bonus endpoint**.

### GET /health

Health check endpoint với thông tin database.

**Response:**

```json
{
  "status": "OK",
  "message": "Server is running",
  "database": "connected",
  "totalHabits": 5
}
```

## Sample Data

Khi lần đầu chạy server, database sẽ tự động được seed với 5 thói quen mẫu:

1. Tập thể dục 30 phút
2. Thiền 10 phút
3. Viết nhật ký
4. Học tiếng Anh
5. Ngủ đủ 8 giờ

## Database

- Database file: `server/habits.db`
- Sử dụng `better-sqlite3` để kết nối SQLite
- Database được tạo tự động khi server khởi động lần đầu
- Dữ liệu được lưu trữ thật trong file database

## Lưu ý

- Backend sử dụng database SQLite thật để lưu trữ dữ liệu
- Frontend (React Native) cũng có SQLite riêng để lưu trữ offline
- Khi import từ API, dữ liệu sẽ được copy từ backend database vào frontend database
