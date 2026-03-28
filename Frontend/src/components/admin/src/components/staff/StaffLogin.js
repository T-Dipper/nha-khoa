import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { staffPath } from "../../constants/routes";

const StaffLogin = () => {
  const [form, setForm] = useState({ code: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await axios.post(
        "http://localhost:3000/api/staff/login",
        form
      );
      localStorage.setItem("staff", JSON.stringify(res.data));
      navigate(staffPath("/dashboard"));
    } catch (err) {
      setError(
        err.response?.data?.message || "Mã đăng nhập hoặc mật khẩu không đúng"
      );
    }
  };

  return (
    <div className="staff-login-page">
      <div className="staff-login-box">
        <h2>Đăng Nhập Nhân Viên</h2>
        <p>Hệ thống quản lý phòng khám</p>

        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit} className="staff-login-form">
          <label htmlFor="staff-code">Mã đăng nhập</label>
          <input
            id="staff-code"
            name="code"
            placeholder="Nhập mã đăng nhập"
            onChange={handleChange}
            required
          />

          <label htmlFor="staff-password">Mật khẩu</label>
          <input
            id="staff-password"
            name="password"
            type="password"
            placeholder="Nhập mật khẩu"
            onChange={handleChange}
            required
          />

          <button type="submit" className="staff-legacy-logout-btn">
            Đăng nhập
          </button>
        </form>
      </div>
    </div>
  );
};

export default StaffLogin;
