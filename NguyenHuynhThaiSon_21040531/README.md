# Habit Tracker - React Native Expo App

Ứng dụng quản lý thói quen hàng ngày được xây dựng bằng React Native Expo và SQLite.

## Tính năng

- ✅ Quản lý danh sách thói quen (CRUD)
- ✅ Đánh dấu hoàn thành thói quen trong ngày
- ✅ Tìm kiếm và lọc thói quen real-time
- ✅ Import thói quen mẫu từ API
- ✅ Lưu trữ dữ liệu offline với SQLite
- ✅ Pull to refresh
- ✅ UI/UX hiện đại và thân thiện

## Cài đặt và Chạy

### Frontend (React Native)

1. Cài đặt dependencies:

```bash
cd NguyenHuynhThaiSon_21040531
npm install
```

2. Chạy ứng dụng:

```bash
npm start
# hoặc
expo start
```

3. Chọn platform:

- Nhấn `a` cho Android
- Nhấn `i` cho iOS
- Nhấn `w` cho Web

### Backend Server

1. Cài đặt dependencies:

```bash
cd server
npm install
```

2. Chạy server:

```bash
npm start
```

Server sẽ chạy tại `http://localhost:3000`

**Lưu ý:** Khi test trên thiết bị thật, cần thay `localhost` trong file `config/api.ts` bằng IP của máy tính.

## Cấu trúc Project

```
NguyenHuynhThaiSon_21040531/
├── App.js                 # Entry point với SafeAreaView
├── db.ts                  # Kết nối SQLite
├── database.ts            # Khởi tạo DB và seed data
├── config/
│   └── api.ts            # Cấu hình API endpoints
├── hooks/
│   └── useHabits.ts      # Custom hook quản lý habits
├── screens/
│   └── HabitListScreen.tsx  # Màn hình danh sách habits
└── components/
    └── HabitModal.tsx    # Modal thêm/sửa habit

server/
└── index.js              # Express server API
```

## Database Schema

Bảng `habits`:

- `id`: INTEGER PRIMARY KEY AUTOINCREMENT
- `title`: TEXT NOT NULL
- `description`: TEXT
- `active`: INTEGER DEFAULT 1
- `done_today`: INTEGER DEFAULT 0
- `created_at`: INTEGER

## API Endpoints

### GET /api/habits

Lấy danh sách thói quen mẫu từ server.

Response:

```json
[
  {
    "name": "Tập thể dục 30 phút",
    "description": "Tập thể dục mỗi ngày để giữ sức khỏe",
    "active": 1
  }
]
```

## Các Câu Hỏi Đã Hoàn Thành

- ✅ Câu 1: Khởi tạo & cấu hình dự án
- ✅ Câu 2: Tạo bảng và seed sample data
- ✅ Câu 3: Màn hình danh sách với hooks
- ✅ Câu 4: Modal thêm thói quen mới
- ✅ Câu 5: Đánh dấu hoàn thành (toggle done_today)
- ✅ Câu 6: Sửa thông tin thói quen
- ✅ Câu 7: Xóa thói quen với confirmation
- ✅ Câu 8: Tìm kiếm/Filter real-time
- ✅ Câu 9: Fetch API & Import thói quen mẫu
- ✅ Câu 10: Custom hook + cải thiện UI/UX
- ✅ Câu 11: EAS build preview (xem EAS_BUILD_README.md)

## Commit Messages

Các commit đã được thực hiện theo yêu cầu:

- `feat(Q1): init expo project and sqlite setup for habit tracker`
- `feat(Q2): create habits table and seed sample`
- `feat(Q3): habit list screen with hooks and empty state`
- `feat(Q4): add habit modal and insert`
- `feat(Q5): toggle done_today state for habit`
- `feat(Q6): edit habit via modal`
- `feat(Q7): delete habit with confirm`
- `feat(Q8): realtime habit search and optional active filter`
- `feat(Q9): import habits from API with merge and states`
- `feat(Q10): extract useHabits hook and improve UI/UX`
- `chore(Q11): add EAS preview link text file`

## Tác giả

Nguyễn Huỳnh Thái Sơn - MSSV: 21040531
