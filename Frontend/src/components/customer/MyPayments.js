import axios from "axios";
import { useEffect, useState } from "react";

const MyPayments = () => {
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("user") || "null");
    const customerId = session?.user?._id;

    if (!customerId) {
      alert("Bạn cần đăng nhập để xem thanh toán");
      return;
    }

    axios
      .get(`http://localhost:3000/api/payments/customer/${customerId}`)
      .then((res) => setPayments(res.data))
      .catch(() => alert("Không thể tải trạng thái thanh toán"));
  }, []);

  return (
    <div className="payments">
      <h2>Trạng thái thanh toán</h2>
      <ul>
        {payments.map((p) => (
          <li key={p._id}>
            {p.service || "Chưa cập nhật"} - {p.status} ({p.method})
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MyPayments;
