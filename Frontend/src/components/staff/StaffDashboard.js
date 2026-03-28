import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { staffPath } from "../../constants/routes";

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("vi-VN");
};

const formatTime = (value) => {
  if (!value) return "-";
  return String(value).slice(0, 5);
};

const normalizeDateKey = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (!Number.isNaN(d.getTime())) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
  }
  if (typeof value === "string") {
    return value.slice(0, 10);
  }
  return "";
};

const getCustomerName = (booking) => {
  return (
    booking?.customerName ||
    booking?.customer ||
    booking?.patientName ||
    booking?.fullName ||
    "Kh�ch h�ng"
  );
};

const getDoctorName = (booking) =>
  booking?.doctorName || booking?.doctor || "Ch�a ph�n b�c s?";

const StaffDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const staffSession = localStorage.getItem("staff");
    if (!staffSession) {
      navigate(staffPath("/login"));
      return;
    }

    const loadData = async () => {
      try {
        const [bookingsRes, paymentsRes] = await Promise.all([
          axios.get("http://localhost:3000/api/bookings"),
          axios.get("http://localhost:3000/api/payments")
        ]);

        setBookings(bookingsRes.data || []);
        setPayments(paymentsRes.data || []);
      } catch {
        setBookings([]);
        setPayments([]);
      }
    };

    loadData();
  }, [navigate]);

  const todayKey = useMemo(() => normalizeDateKey(new Date()), []);

  const todayAppointments = useMemo(() => {
    return bookings
      .filter((booking) => normalizeDateKey(booking.date) === todayKey)
      .slice(0, 6);
  }, [bookings, todayKey]);

  const stats = useMemo(() => {
    const pendingPayments = payments.filter(
      (p) => p.status !== "completed"
    ).length;
    return {
      totalBookings: bookings.length,
      totalCustomers: new Set(
        bookings.map((b) => b.customerId || getCustomerName(b))
      ).size,
      pendingPayments
    };
  }, [bookings, payments]);

  return (
    <div className="staff-legacy-wrap">
      <section className="staff-legacy-panel">
        <h2 className="staff-legacy-section-title">Chức Năng Chính</h2>

        <div className="staff-legacy-card-grid">
          <Link to={staffPath("/appointments")} className="staff-legacy-card">
            <div className="staff-legacy-card-icon">??</div>
            <h3>Lịch Hẹn</h3>
            <p>Quản lí lịch khám</p>
          </Link>

          <Link to={staffPath("/customers")} className="staff-legacy-card">
            <div className="staff-legacy-card-icon">??</div>
            <h3>Khách Hàng</h3>
            <p>Theo dõi khách hàng đặt lịch</p>
          </Link>

          <Link to={staffPath("/payments")} className="staff-legacy-card">
            <div className="staff-legacy-card-icon">??</div>
            <h3>Quản Lí Thanh Toán</h3>
            <p>Xác nhận và cập nhật</p>
          </Link>

          <Link to={staffPath("/reports")} className="staff-legacy-card">
            <div className="staff-legacy-card-icon">??</div>
            <h3>Báo Cáo</h3>
            <p>Thống kê doanh thu</p>
          </Link>
        </div>
      </section>

      <section className="staff-legacy-panel">
        <h2 className="staff-legacy-section-title">Lịch Hẹn Hôm Nay</h2>

        <div className="staff-legacy-table-wrap">
          <table className="staff-legacy-table">
            <thead>
              <tr>
                <th>Dịch Vụ</th>
                <th>Bác Sĩ</th>
                <th>Ngày</th>
                <th>Giờ</th>
                <th>Trạng Thái</th>
              </tr>
            </thead>
            <tbody>
              {todayAppointments.length > 0 ? (
                todayAppointments.map((item) => (
                  <tr key={item._id}>
                    <td>{item.service || "Chưa cập nhật"}</td>
                    <td>{getDoctorName(item)}</td>
                    <td>{formatDate(item.date)}</td>
                    <td>{formatTime(item.time)}</td>
                    <td>
                      <span
                        className={`staff-status-badge status-${item.status || "pending"}`}
                      >
                        {item.status || "Chưa xác nhận"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="staff-empty-cell">
                    Chưa có lịch hẹn trong hôm nay.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="staff-legacy-stat-row">
        <div className="staff-legacy-stat-card">
          <span>Tổng số lịch hẹn</span>
          <strong>{stats.totalBookings}</strong>
        </div>
        <div className="staff-legacy-stat-card">
          <span>Khách hàng đặt lịch</span>
          <strong>{stats.totalCustomers}</strong>
        </div>
        <div className="staff-legacy-stat-card">
          <span>Thanh toán chưa xử lý</span>
          <strong>{stats.pendingPayments}</strong>
        </div>
      </section>
    </div>
  );
};

export default StaffDashboard;
