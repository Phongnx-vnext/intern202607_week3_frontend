# Frontend tuần 3 (Vue + Vite)

UI sẵn để gọi API tuần 3: tạo user, login JWT, xem / thêm / sửa sách. Xóa hiện khi `role === 0` (`GET /auth/me`). Form tạo user gửi `role` số: `0` admin, mặc định `1`.

## Chạy

**1. Backend** (repo FastAPI, cổng 8000):

```bash
uvicorn app.main:app --reload
```

CORS: API phải cho phép `http://localhost:5173` và `http://127.0.0.1:5173` (bài 5 điền TODO trong `app/main.py`).

**2. Frontend** — [Node.js](https://nodejs.org/) 18+:

```bash
npm install
npm run dev
```

Mở http://localhost:5173

Username ≥ 3 ký tự, password ≥ 8 ký tự, chọn role → Đăng nhập → thêm sách. `role` khác `0`: không nút Xóa. `0`: có nút Xóa.

Chưa có `POST /users` và `/auth/login` thì form tài khoản báo lỗi — xong bài 2–3 rồi thử lại. List sách chạy được từ bài 1.

API mặc định `http://127.0.0.1:8000/api/v1`. Cần đổi thì tạo `.env` rồi restart `npm run dev`:

```text
VITE_API_URL=http://127.0.0.1:8000/api/v1
```
