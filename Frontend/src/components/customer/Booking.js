import axios from "axios";
import { useState } from "react";

const Booking = () => {
  const [form, setForm] = useState({
    service: "",
    doctor: "",
    date: "",
    time: "",
    notes: "",
    paymentMethod: "later",
    amount: 0
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const session = JSON.parse(localStorage.getItem("user") || "null");
    if (!session?.token) {
      alert("Bạn cần đăng nhập trước khi đặt lịch");
      return;
    }

    try {
      await axios.post("http://localhost:3000/api/bookings", form);
      alert("Đặt lịch thành công");
    } catch (err) {
      alert(err.response?.data?.message || "Lỗi khi đặt lịch");
    }
  };

  return (
    <div className="booking-page">
      <h2>Đặt lịch khám</h2>
      <form onSubmit={handleSubmit}>
        <input
          name="service"
          placeholder="Dịch vụ"
          onChange={handleChange}
          required
        />
        <input
          name="doctor"
          placeholder="Bác sĩ"
          onChange={handleChange}
          required
        />
        <input type="date" name="date" onChange={handleChange} required />
        <select name="time" onChange={handleChange} required>
          <option value="">-- Chọn giờ --</option>
          <option>08:00</option>
          <option>09:00</option>
          <option>10:00</option>
        </select>
        <input
          type="number"
          min="0"
          name="amount"
          placeholder="Chi phí dự kiến"
          onChange={handleChange}
        />
        <textarea name="notes" placeholder="Ghi chú" onChange={handleChange} />
        <button type="submit">Xác nhận</button>
      </form>
    </div>
  );
};

export default Booking;
