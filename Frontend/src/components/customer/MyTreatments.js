import axios from "axios";
import { useEffect, useState } from "react";

const MyTreatments = () => {
  const [treatments, setTreatments] = useState([]);

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("user") || "null");
    const customerId = session?.user?._id;

    if (!customerId) {
      alert("Bạn cần đăng nhập để xem điều trị");
      return;
    }

    axios
      .get(`http://localhost:3000/api/treatments/customer/${customerId}`)
      .then((res) => setTreatments(res.data))
      .catch(() => alert("Không thể tải thông tin điều trị"));
  }, []);

  return (
    <div className="treatments">
      <h2>Quá trình điều trị</h2>
      <ul>
        {treatments.map((t) => (
          <li key={t._id}>
            <b>{t.description || "Liệu trình"}</b>
            <br />
            Chi phí: {(Number(t.cost) || 0).toLocaleString("vi-VN")} đ - Trạng thái: {t.status}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MyTreatments;
