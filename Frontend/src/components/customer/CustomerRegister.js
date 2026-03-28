import axios from "axios";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const CustomerRegister = () => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      const payload = { ...form };
      delete payload.confirmPassword;
      const res = await axios.post("http://localhost:3000/api/auth/register", payload);
      localStorage.setItem("user", JSON.stringify(res.data));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Đăng ký thất bại");
    }
  };

  return (
    <section className="customer-auth-page">
      <div className="customer-auth-box register-centered">
        <h2>Đăng Ký Khách Hàng</h2>
        <p>Tạo tài khoản để bắt đầu</p>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="register-row">
            <input
              name="firstName"
              placeholder="Họ"
              value={form.firstName}
              onChange={handleChange}
              required
            />
            <input
              name="lastName"
              placeholder="Tên"
              value={form.lastName}
              onChange={handleChange}
              required
            />
          </div>
          <input
            name="phone"
            placeholder="Số điện thoại"
            value={form.phone}
            onChange={handleChange}
            required
          />
          <input
            name="email"
            placeholder="Email"
            value={form.email}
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
          <input
            type="password"
            name="confirmPassword"
            placeholder="Xác nhận mật khẩu"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
          <button type="submit">Đăng Ký</button>
        </form>

        <div className="customer-auth-switch">
          Đã có tài khoản? <Link to="/login">Đăng Nhập</Link>
        </div>
      </div>
    </section>
  );
};

export default CustomerRegister;
