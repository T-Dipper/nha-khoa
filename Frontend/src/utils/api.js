const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:3000";

export async function apiGet(path) {
  try {
    const res = await fetch(`${API_BASE}${path}`);
    if (!res.ok) throw new Error(await res.text());
    return await res.json();
  } catch (err) {
    console.warn("GET API fail:", err);
    return { __fallback: true, error: err.message };
  }
}

export async function apiPost(path, body) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await res.text());
    return await res.json();
  } catch (err) {
    console.warn("POST API fail:", err);
    return { __fallback: true, error: err.message, data: body };
  }
}

export async function apiPut(path, body) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await res.text());
    return await res.json();
  } catch (err) {
    console.warn("PUT API fail:", err);
    return { __fallback: true, error: err.message };
  }
}

export async function apiDelete(path) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      method: "DELETE"
    });
    if (!res.ok) throw new Error(await res.text());
    return await res.json();
  } catch (err) {
    console.warn("DELETE API fail:", err);
    return { __fallback: true, error: err.message };
  }
}
