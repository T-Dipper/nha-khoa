import axios from "axios";
import { useEffect, useState } from "react";

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:3000/api/doctors")
      .then((res) => setDoctors(res.data))
      .catch(() => alert("Không thể tải danh sách bác sĩ"));
  }, []);

  return (
    <div className="doctors">
      <h2>Đội ngũ bác sĩ</h2>
      <div className="doctor-list">
        {doctors.map((d) => (
          <div key={d._id} className="doctor-card">
            <img src={d.image || "/pic/male-dentist-professional.png"} alt={d.name} />
            <h3>{d.name}</h3>
            <p>Chuyên khoa: {d.specialty || "Tổng quát"}</p>
            <p>Kinh nghiệm: {d.experience || 0} năm</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Doctors;
