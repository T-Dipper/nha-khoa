import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const CustomerLogin = () => {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post("http://localhost:3000/api/auth/login", form);
      localStorage.setItem("user", JSON.stringify(res.data));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Đăng nhập thất bại");
    }
  };

  return (
    <section className="customer-auth-page">
      <div className="customer-auth-box">
        <h2>Đăng Nhập Khách Hàng</h2>
        <p>Truy cập tài khoản để tiếp tục</p>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            name="identifier"
            placeholder="Email hoặc số điện thoại"
            value={form.identifier}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Mật khẩu"
            value={form.password}
            onChange={handleChange}
            required
          />
          <button type="submit">Đăng Nhập</button>
        </form>

        <div className="customer-auth-switch">
          Bạn chưa có tài khoản? <Link to="/register">Đăng Ký</Link>
        </div>
      </div>
    </section>
  );
};

export default CustomerLogin;
