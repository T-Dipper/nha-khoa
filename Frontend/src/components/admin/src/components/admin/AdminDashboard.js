import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const [stats, setStats] = useState({ staffs: 0, customers: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    const adminSession = localStorage.getItem("admin");
    if (!adminSession) {
      navigate("/admin/login");
      return;
    }

    const loadData = async () => {
      try {
        const [staffRes, customerRes] = await Promise.all([
          axios.get("http://localhost:3000/api/staff"),
          axios.get("http://localhost:3000/api/customers")
        ]);

        setStats({
          staffs: staffRes.data?.length || 0,
          customers: customerRes.data?.length || 0
        });
      } catch {
        setStats({ staffs: 0, customers: 0 });
      }
    };

    loadData();
  }, [navigate]);

  return (
    <div className="staff-legacy-wrap">
      <section className="staff-legacy-panel admin-panel">
        <h2 className="staff-legacy-section-title admin-section-title">Quản Trị Hệ Thống</h2>
        <div className="staff-legacy-card-grid">
          <Link to="/admin/staffs" className="staff-legacy-card admin-card">
            <div className="staff-legacy-card-icon">👨‍⚕️</div>
            <h3>Quản Lý Nhân Viên</h3>
            <p>Xem danh sách và thông tin tài khoản nội bộ</p>
          </Link>
          <Link to="/admin/customers" className="staff-legacy-card admin-card">
            <div className="staff-legacy-card-icon">🧾</div>
            <h3>Quản Lý Khách Hàng</h3>
            <p>Theo dõi khách hàng đã đăng ký trong hệ thống</p>
          </Link>
        </div>
      </section>

      <section className="staff-legacy-stat-row admin-stat-row">
        <div className="staff-legacy-stat-card admin-stat-card">
          <span>Tổng nhân viên</span>
          <strong>{stats.staffs}</strong>
        </div>
        <div className="staff-legacy-stat-card admin-stat-card">
          <span>Tổng khách hàng</span>
          <strong>{stats.customers}</strong>
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
