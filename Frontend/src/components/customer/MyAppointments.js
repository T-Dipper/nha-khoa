import axios from "axios";
import { useEffect, useState } from "react";

const MyAppointments = () => {
  const [appointments, setAppointments] = useState([]);

  useEffect(() => {
    const session = JSON.parse(localStorage.getItem("user") || "null");
    const customerId = session?.user?._id;

    if (!customerId) {
      alert("Bạn cần đăng nhập để xem lịch khám");
      return;
    }

    axios
      .get(`http://localhost:3000/api/bookings/customer/${customerId}`)
      .then((res) => setAppointments(res.data))
      .catch(() => alert("Không thể tải danh sách lịch khám"));
  }, []);

  return (
    <div className="appointments">
      <h2>Lịch hẹn của tôi</h2>
      <ul>
        {appointments.map((a) => (
          <li key={a._id}>
            {a.service} - {a.doctor || a.doctorName} ({a.date} {a.time})
          </li>
        ))}
      </ul>
    </div>
  );
};

export default MyAppointments;
