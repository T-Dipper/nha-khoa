import axios from "axios";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { staffPath } from "../../constants/routes";

const Report = () => {
  const [data, setData] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const staffSession = localStorage.getItem("staff");
    if (!staffSession) {
      navigate(staffPath("/login"));
      return;
    }

    axios
      .get("http://localhost:3000/api/reports")
      .then((res) => setData(res.data || []))
      .catch(() => alert("Không thể tải dữ liệu báo cáo"));
  }, [navigate]);

  return (
    <div className="staff-page-wrap">
      <div className="staff-page-head">
        <h2>Báo Cáo & Thống Kê</h2>
        <Link to={staffPath("/dashboard")} className="staff-outline-btn">
          Quay lại Dashboard
        </Link>
      </div>

      <div className="staff-legacy-table-wrap">
        <table className="staff-legacy-table">
          <thead>
            <tr>
              <th>Dịch Vụ</th>
              <th>Số Lượng</th>
              <th>Doanh Thu</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((r, i) => (
                <tr key={i}>
                  <td>{r.service || "Chưa xác định"}</td>
                  <td>{r.count || 0}</td>
                  <td>{(Number(r.revenue) || 0).toLocaleString("vi-VN")} đ</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="staff-empty-cell">
                  Chưa có dữ liệu báo cáo.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Report;
