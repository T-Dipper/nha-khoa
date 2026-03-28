import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { staffPath } from "../../constants/routes";

export default function Payment() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadPayments = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/payments");
      setPayments(res.data || []);
    } catch {
      setPayments([]);
      alert("Không thể tải danh sách thanh toán");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const staffUser = localStorage.getItem("staff");
    if (!staffUser) {
      navigate(staffPath("/login"));
      return;
    }
    loadPayments();
  }, [navigate]);

  const updatePaymentStatus = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:3000/api/payments/${id}`, {
        status: newStatus
      });
      await loadPayments();
    } catch {
      alert("Không thể cập nhật trạng thái thanh toán");
    }
  };

  const totalRevenue = useMemo(
    () => payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
    [payments]
  );

  const completedPayments = useMemo(
    () => payments.filter((p) => p.status === "completed").length,
    [payments]
  );

  return (
    <div className="staff-page-wrap">
      <div className="staff-page-head">
        <h2>Quản Lý Thanh Toán</h2>
        <Link to={staffPath("/dashboard")} className="staff-outline-btn">
          Quay lại Dashboard
        </Link>
      </div>

      <div className="staff-legacy-stat-row">
        <div className="staff-legacy-stat-card">
          <span>Tổng doanh thu</span>
          <strong>{totalRevenue.toLocaleString("vi-VN")} đ</strong>
        </div>
        <div className="staff-legacy-stat-card">
          <span>Thanh toán hoàn thành</span>
          <strong>{completedPayments}</strong>
        </div>
      </div>

      <div className="staff-legacy-table-wrap">
        {loading ? (
          <p className="staff-empty-cell">Đang tải...</p>
        ) : (
          <table className="staff-legacy-table">
            <thead>
              <tr>
                <th>Dịch Vụ</th>
                <th>Số Tiền</th>
                <th>Phương Thức</th>
                <th>Ngày</th>
                <th>Trạng Thái</th>
                <th>Hành Động</th>
              </tr>
            </thead>
            <tbody>
              {payments.length > 0 ? (
                payments.map((payment) => (
                  <tr key={payment._id}>
                    <td>{payment.service || "Chưa cập nhật"}</td>
                    <td>
                      {(Number(payment.amount) || 0).toLocaleString("vi-VN")} đ
                    </td>
                    <td>
                      {payment.method === "online" ? "Online" : "Tại quầy"}
                    </td>
                    <td>
                      {payment.createdAt
                        ? new Date(payment.createdAt).toLocaleDateString(
                            "vi-VN"
                          )
                        : "-"}
                    </td>
                    <td>
                      <span
                        className={`staff-status-badge ${
                          payment.status === "completed"
                            ? "status-completed"
                            : "status-pending"
                        }`}
                      >
                        {payment.status === "completed"
                          ? "Đã thanh toán"
                          : "Chưa thanh toán"}
                      </span>
                    </td>
                    <td>
                      {payment.status !== "completed" && (
                        <button
                          className="staff-mini-btn"
                          onClick={() =>
                            updatePaymentStatus(payment._id, "completed")
                          }
                        >
                          Xác nhận
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="staff-empty-cell">
                    Không có thanh toán nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
