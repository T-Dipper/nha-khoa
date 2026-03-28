import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const adminSession = localStorage.getItem("admin");
    if (!adminSession) {
      navigate("/admin/login");
      return;
    }

    axios
      .get("http://localhost:3000/api/customers")
      .then((res) => setCustomers(res.data || []))
      .catch(() => setCustomers([]));
  }, [navigate]);

  return (
    <div className="staff-page-wrap">
      <div className="staff-page-head admin-page-head">
        <h2>Danh Sách Khách Hàng</h2>
        <Link
          to="/admin/dashboard"
          className="staff-outline-btn admin-outline-btn"
        >
          Quay lại Admin
        </Link>
      </div>

      <div className="staff-legacy-table-wrap admin-table-wrap">
        <table className="staff-legacy-table">
          <thead>
            <tr>
              <th>Họ</th>
              <th>Tên</th>
              <th>Email</th>
              <th>Số điện thoại</th>
              <th>Ngày tạo</th>
            </tr>
          </thead>
          <tbody>
            {customers.length > 0 ? (
              customers.map((customer) => (
                <tr key={customer._id}>
                  <td>{customer.firstName || "-"}</td>
                  <td>{customer.lastName || "-"}</td>
                  <td>{customer.email || "-"}</td>
                  <td>{customer.phone || "-"}</td>
                  <td>
                    {customer.createdAt
                      ? new Date(customer.createdAt).toLocaleDateString("vi-VN")
                      : "-"}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="staff-empty-cell">
                  Không có dữ liệu khách hàng.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCustomers;
