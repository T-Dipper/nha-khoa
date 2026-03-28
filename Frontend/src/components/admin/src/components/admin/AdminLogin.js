import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const AdminLogin = () => {
  const [form, setForm] = useState({ code: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await axios.post("http://localhost:3000/api/admin/auth/login", form);
      localStorage.setItem("admin", JSON.stringify(res.data));
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Dang nhap that bai");
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-box staff-login-box">
        <h2>Dang Nhap Admin</h2>
        <p>Quan ly nhan vien va khach hang</p>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit} className="staff-login-form">
          <label htmlFor="admin-code">Ma dang nhap</label>
          <input
            id="admin-code"
            name="code"
            placeholder="Nhap ma admin"
            onChange={handleChange}
            required
          />

          <label htmlFor="admin-password">Mat khau</label>
          <input
            id="admin-password"
            name="password"
            type="password"
            placeholder="Nhap mat khau"
            onChange={handleChange}
            required
          />

          <button type="submit" className="staff-legacy-logout-btn admin-logout-btn">
            Dang nhap
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
