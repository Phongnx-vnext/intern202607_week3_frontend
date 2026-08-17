<script setup>
import { onMounted, reactive, ref } from "vue";
import {
  createBook,
  deleteBook,
  getMe,
  listBooks,
  login,
  register,
  updateBook,
} from "./api.js";

const username = ref(localStorage.getItem("username") || "");
const role = ref(localStorage.getItem("role") ?? "");
const authUser = ref("");
const authPass = ref("");
const authRole = ref(1);
const message = ref("");
const error = ref("");
const books = ref([]);
const editingId = ref(null);

const form = reactive({
  title: "",
  year: 2024,
  summary: "",
});

function isLoggedIn() {
  return Boolean(localStorage.getItem("access_token"));
}

function canDelete() {
  if (!isLoggedIn()) {
    return false;
  }
  if (role.value === "") {
    return true;
  }
  return Number(role.value) === 0;
}

function roleLabel() {
  if (role.value === "") {
    return "";
  }
  return Number(role.value) === 0 ? "0 · admin" : `${role.value} · user`;
}

async function loadMe() {
  if (!isLoggedIn()) {
    role.value = "";
    return;
  }
  try {
    const me = await getMe();
    role.value = me.role ?? "";
    if (me.username) {
      username.value = me.username;
      localStorage.setItem("username", me.username);
    }
    localStorage.setItem("role", String(role.value));
  } catch {
    role.value = "";
    localStorage.removeItem("role");
  }
}

function setStatus(text, isError = false) {
  error.value = isError ? text : "";
  message.value = isError ? "" : text;
}

async function loadBooks() {
  try {
    books.value = await listBooks();
  } catch (err) {
    setStatus(err.message, true);
  }
}

async function onRegister() {
  try {
    await register(authUser.value, authPass.value, authRole.value);
    setStatus("Đăng ký xong. Bấm Đăng nhập.");
  } catch (err) {
    setStatus(err.message, true);
  }
}

async function onLogin() {
  try {
    const data = await login(authUser.value, authPass.value);
    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("username", authUser.value);
    username.value = authUser.value;
    authPass.value = "";
    await loadMe();
    setStatus("Đăng nhập thành công.");
  } catch (err) {
    setStatus(err.message, true);
  }
}

function onLogout() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("username");
  localStorage.removeItem("role");
  username.value = "";
  role.value = "";
  setStatus("Đã đăng xuất. Vẫn xem được danh sách sách.");
}

function startEdit(book) {
  editingId.value = book.id;
  form.title = book.title;
  form.year = book.year;
  form.summary = book.summary || "";
}

function resetForm() {
  editingId.value = null;
  form.title = "";
  form.year = 2024;
  form.summary = "";
}

async function onSaveBook() {
  const payload = {
    title: form.title,
    year: Number(form.year),
    summary: form.summary || null,
  };
  try {
    if (editingId.value) {
      await updateBook(editingId.value, payload);
      setStatus("Đã cập nhật sách.");
    } else {
      await createBook(payload);
      setStatus("Đã thêm sách.");
    }
    resetForm();
    await loadBooks();
  } catch (err) {
    setStatus(err.message, true);
  }
}

async function onDelete(bookId) {
  if (!confirm("Xóa sách này?")) {
    return;
  }
  try {
    await deleteBook(bookId);
    setStatus("Đã xóa sách.");
    if (editingId.value === bookId) {
      resetForm();
    }
    await loadBooks();
  } catch (err) {
    setStatus(err.message, true);
  }
}

onMounted(async () => {
  await loadBooks();
  await loadMe();
});
</script>

<template>
  <div class="page">
    <header>
      <h1>Books API — tuần 3</h1>
      <p class="hint">
        GET sách không cần token. Thêm / sửa cần đăng nhập. Xóa chỉ dành cho admin.
      </p>
    </header>

    <section class="card">
      <h2>Tài khoản</h2>
      <p v-if="isLoggedIn()" class="ok">
        Đang đăng nhập: <strong>{{ username }}</strong>
        <span v-if="role !== ''" class="muted"> ({{ roleLabel() }})</span>
        <button type="button" class="link" @click="onLogout">Đăng xuất</button>
      </p>
      <form v-else class="row" @submit.prevent="onLogin">
        <input v-model.trim="authUser" placeholder="username" autocomplete="username" />
        <input
          v-model="authPass"
          type="password"
          placeholder="password (tối thiểu 8 ký tự)"
          autocomplete="current-password"
        />
        <button type="submit">Đăng nhập</button>
        <select v-model.number="authRole" aria-label="role khi đăng ký">
          <option :value="1">user (1)</option>
          <option :value="0">admin (0)</option>
        </select>
        <button type="button" class="secondary" @click="onRegister">Đăng ký</button>
      </form>
    </section>

    <p v-if="message" class="ok">{{ message }}</p>
    <p v-if="error" class="err">{{ error }}</p>

    <section class="card">
      <h2>{{ editingId ? "Sửa sách" : "Thêm sách" }}</h2>
      <p v-if="!isLoggedIn()" class="hint">Cần đăng nhập rồi mới gửi được form này.</p>
      <form class="stack" @submit.prevent="onSaveBook">
        <label>
          Tiêu đề
          <input v-model.trim="form.title" required />
        </label>
        <label>
          Năm
          <input v-model.number="form.year" type="number" min="1000" max="2100" required />
        </label>
        <label>
          Tóm tắt (không bắt buộc)
          <textarea v-model.trim="form.summary" rows="3"></textarea>
        </label>
        <div class="row">
          <button type="submit">{{ editingId ? "Lưu" : "Thêm" }}</button>
          <button v-if="editingId" type="button" class="secondary" @click="resetForm">
            Hủy sửa
          </button>
        </div>
      </form>
    </section>

    <section class="card">
      <h2>Danh sách</h2>
      <button type="button" class="secondary" @click="loadBooks">Tải lại</button>
      <p v-if="!books.length" class="hint">Chưa có sách.</p>
      <ul class="list">
        <li v-for="book in books" :key="book.id">
          <div>
            <strong>{{ book.title }}</strong>
            <span class="muted"> ({{ book.year }})</span>
            <p v-if="book.summary" class="summary">{{ book.summary }}</p>
          </div>
          <div class="row">
            <button type="button" class="secondary" @click="startEdit(book)">Sửa</button>
            <button
              v-if="canDelete()"
              type="button"
              class="danger"
              @click="onDelete(book.id)"
            >
              Xóa
            </button>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
