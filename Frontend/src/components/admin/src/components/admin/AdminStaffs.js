import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const AdminStaffs = () => {
  const [staffs, setStaffs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const adminSession = localStorage.getItem("admin");
    if (!adminSession) {
      navigate("/admin/login");
      return;
    }

    axios
      .get("http://localhost:3000/api/staff")
      .then((res) => setStaffs(res.data || []))
      .catch(() => setStaffs([]));
  }, [navigate]);

  return (
    <div className="staff-page-wrap">
      <div className="staff-page-head admin-page-head">
        <h2>Danh Sách Nhân Viên</h2>
        <Link to="/admin/dashboard" className="staff-outline-btn admin-outline-btn">
          Quay lại Admin
        </Link>
      </div>

      <div className="staff-legacy-table-wrap admin-table-wrap">
        <table className="staff-legacy-table">
          <thead>
            <tr>
              <th>Mã</th>
              <th>Họ tên</th>
              <th>Vai trò</th>
              <th>Email</th>
              <th>Số điện thoại</th>
            </tr>
          </thead>
          <tbody>
            {staffs.length > 0 ? (
              staffs.map((staff) => (
                <tr key={staff._id}>
                  <td>{staff.code || "-"}</td>
                  <td>{staff.fullName || staff.name || "-"}</td>
                  <td>{staff.role || "-"}</td>
                  <td>{staff.email || "-"}</td>
                  <td>{staff.phone || "-"}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="staff-empty-cell">
                  Không có dữ liệu nhân viên.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminStaffs;
