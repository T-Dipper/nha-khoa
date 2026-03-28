import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { staffPath } from "../../constants/routes";

const statusText = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  completed: "Hoàn tất",
  canceled: "Đã hủy"
};

const formatDate = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("vi-VN");
};

const getCustomerName = (booking) => {
  return (
    booking?.customerName ||
    booking?.customer ||
    booking?.patientName ||
    booking?.fullName ||
    "Khách hàng"
  );
};

const getDoctorName = (booking) =>
  booking?.doctorName || booking?.doctor || "Chưa phân bổ bác sĩ";

const Appointment = () => {
  const [appointments, setAppointments] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const navigate = useNavigate();

  const loadAppointments = async () => {
    try {
      const res = await axios.get("http://localhost:3000/api/bookings");
      setAppointments(res.data || []);
    } catch {
      alert("Không thể tải lịch khám");
      setAppointments([]);
    }
  };

  useEffect(() => {
    const staffSession = localStorage.getItem("staff");
    if (!staffSession) {
      navigate(staffPath("/login"));
      return;
    }
    loadAppointments();
  }, [navigate]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:3000/api/bookings/${id}/status`, {
        status: newStatus
      });
      await loadAppointments();
    } catch {
      alert("Không thể cập nhật trạng thái lịch hẹn");
    }
  };

  const filteredAppointments = useMemo(() => {
    if (statusFilter === "all") return appointments;
    return appointments.filter(
      (item) => (item.status || "pending") === statusFilter
    );
  }, [appointments, statusFilter]);

  return (
    <div className="staff-page-wrap">
      <div className="staff-page-head">
        <h2>Quản Lý Lịch Hẹn</h2>
        <Link to={staffPath("/dashboard")} className="staff-outline-btn">
          Quay lại Dashboard
        </Link>
      </div>

      <div className="staff-filter-row">
        <label htmlFor="statusFilter">Lọc trạng thái</label>
        <select
          id="statusFilter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Tất cả</option>
          <option value="pending">Chờ xác nhận</option>
          <option value="confirmed">Đã xác nhận</option>
          <option value="completed">Hoàn tất</option>
          <option value="canceled">Đã hủy</option>
        </select>
      </div>

      <div className="staff-legacy-table-wrap">
        <table className="staff-legacy-table">
          <thead>
            <tr>
              <th>Khách Hàng</th>
              <th>Dịch Vụ</th>
              <th>Bác Sĩ</th>
              <th>Ngày</th>
              <th>Giờ</th>
              <th>Trạng Thái</th>
              <th>Thao Tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((item) => {
                const currentStatus = item.status || "pending";
                return (
                  <tr key={item._id}>
                    <td>{getCustomerName(item)}</td>
                    <td>{item.service || "Chưa cập nhật"}</td>
                    <td>{getDoctorName(item)}</td>
                    <td>{formatDate(item.date)}</td>
                    <td>{item.time || "-"}</td>
                    <td>
                      <span
                        className={`staff-status-badge status-${currentStatus}`}
                      >
                        {statusText[currentStatus] || currentStatus}
                      </span>
                    </td>
                    <td>
                      <div className="staff-action-buttons">
                        {currentStatus === "pending" && (
                          <button
                            className="staff-mini-btn"
                            onClick={() =>
                              handleStatusUpdate(item._id, "confirmed")
                            }
                          >
                            Xác nhận
                          </button>
                        )}
                        {currentStatus !== "completed" && (
                          <button
                            className="staff-mini-btn"
                            onClick={() =>
                              handleStatusUpdate(item._id, "completed")
                            }
                          >
                            Hoàn tất
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="7" className="staff-empty-cell">
                  Không có lịch hẹn phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Appointment;
