import { Link } from "react-router-dom";

const featureCards = [
  {
    icon: "🦷",
    title: "Dịch Vụ",
    desc: "Xem các dịch vụ nha khoa",
    to: "/services"
  },
  { icon: "👨‍⚕️", title: "Bác Sĩ", desc: "Xem thông tin bác sĩ", to: "/doctors" },
  {
    icon: "📅",
    title: "Đặt Lịch Hẹn",
    desc: "Đặt lịch hẹn mới",
    to: "/booking"
  },
  {
    icon: "🗓️",
    title: "Lịch Hẹn Của Tôi",
    desc: "Xem lịch hẹn đã đặt",
    to: "/appointments"
  },
  {
    icon: "💊",
    title: "Điều Trị",
    desc: "Xem tiến độ điều trị",
    to: "/treatments"
  },
  {
    icon: "💳",
    title: "Thanh Toán",
    desc: "Kiểm tra trạng thái thanh toán",
    to: "/payments"
  }
];

const CustomerDashboard = () => {
  const session = JSON.parse(localStorage.getItem("user") || "null");
  const user = session?.user || {};
  const fullName =
    user.fullName ||
    `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
    "Chưa cập nhật";

  return (
    <section className="customer-dashboard-wrapper">
      <h2 className="dashboard-section-title">Các Dịch Vụ Chính</h2>

      <div className="customer-feature-grid">
        {featureCards.map((card) => (
          <Link className="customer-feature-card" key={card.title} to={card.to}>
            <div className="customer-feature-icon">{card.icon}</div>
            <h3>{card.title}</h3>
            <p>{card.desc}</p>
          </Link>
        ))}
      </div>

      <div className="customer-account-card">
        <h3>Thông Tin Tài Khoản</h3>
        <div className="customer-account-grid">
          <div>
            <span>Họ Tên</span>
            <strong>{fullName}</strong>
          </div>
          <div>
            <span>Email</span>
            <strong>{user.email || "Chưa cập nhật"}</strong>
          </div>
          <div>
            <span>Số Điện Thoại</span>
            <strong>{user.phone || "Chưa cập nhật"}</strong>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CustomerDashboard;
