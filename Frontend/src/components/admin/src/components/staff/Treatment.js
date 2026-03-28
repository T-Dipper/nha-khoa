import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { staffPath } from "../../constants/routes";

const getCustomerName = (record) => {
  return record?.customerName || record?.customer || "Khách hàng";
};

const Treatment = () => {
  const [records, setRecords] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const staffSession = localStorage.getItem("staff");
    if (!staffSession) {
      navigate(staffPath("/login"));
      return;
    }

    axios
      .get("http://localhost:3000/api/treatments")
      .then((res) => setRecords(res.data || []))
      .catch(() => alert("Không thể tải dữ liệu điều trị"));
  }, [navigate]);

  return (
    <div className="staff-page-wrap">
      <div className="staff-page-head">
        <h2>Cập Nhật Điều Trị</h2>
        <Link to={staffPath("/dashboard")} className="staff-outline-btn">
          Quay lại Dashboard
        </Link>
      </div>

      <div className="staff-legacy-table-wrap">
        <table className="staff-legacy-table">
          <thead>
            <tr>
              <th>Khách Hàng</th>
              <th>Mã Điều Trị</th>
              <th>Chi Phí </th>
            </tr>
          </thead>
          <tbody>
            {records.length > 0 ? (
              records.map((r) => (
                <tr key={r._id}>
                  <td>{getCustomerName(r)}</td>
                  <td>{r.description || "Chưa cập nhật"}</td>
                  <td>{(Number(r.cost) || 0).toLocaleString("vi-VN")} đ</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="staff-empty-cell">
                  Chưa có dữ liệu điều trị.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Treatment;
