const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1";

function token() {
  return localStorage.getItem("access_token");
}

function formatError(data, status) {
  if (typeof data?.detail === "string") {
    return data.detail;
  }
  if (Array.isArray(data?.detail)) {
    return data.detail.map((item) => item.msg || JSON.stringify(item)).join("; ");
  }
  return `Lỗi HTTP ${status}`;
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  if (options.auth) {
    const value = token();
    if (value) {
      headers.Authorization = `Bearer ${value}`;
    }
  }

  const response = await fetch(`${API}${path}`, { ...options, headers });
  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(formatError(data, response.status));
  }
  return data;
}

export function register(username, password, role = 1) {
  return request("/users", {
    method: "POST",
    body: JSON.stringify({ username, password, role }),
  });
}

export function login(username, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function getMe() {
  return request("/auth/me", { auth: true });
}

export function listBooks() {
  return request("/books");
}

export function createBook(payload) {
  return request("/books", {
    method: "POST",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function updateBook(bookId, payload) {
  return request(`/books/${bookId}`, {
    method: "PUT",
    auth: true,
    body: JSON.stringify(payload),
  });
}

export function deleteBook(bookId) {
  return request(`/books/${bookId}`, {
    method: "DELETE",
    auth: true,
  });
}
