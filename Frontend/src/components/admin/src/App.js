import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
} from "react-router-dom";
import "./App.css";

import AdminCustomers from "./components/admin/AdminCustomers";
import AdminDashboard from "./components/admin/AdminDashboard";
import AdminLogin from "./components/admin/AdminLogin";
import AdminStaffs from "./components/admin/AdminStaffs";
import Appointment from "./components/staff/Appointment";
import Customers from "./components/staff/Customers";
import Payment from "./components/staff/Payment";
import Report from "./components/staff/Report";
import StaffDashboard from "./components/staff/StaffDashboard";
import StaffLogin from "./components/staff/StaffLogin";
import Treatment from "./components/staff/Treatment";

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const staffSession = JSON.parse(localStorage.getItem("staff") || "null");
  const adminSession = JSON.parse(localStorage.getItem("admin") || "null");
  const isAdminRoute = location.pathname.startsWith("/admin");
  const staffName = staffSession?.staff?.name || "Tran Thi Trang";
  const staffRole = staffSession?.staff?.role || "Le tan (Ke toan)";
  const adminName =
    adminSession?.admin?.fullName ||
    adminSession?.admin?.name ||
    adminSession?.staff?.fullName ||
    adminSession?.staff?.name ||
    "Admin";

  const handleStaffLogout = () => {
    localStorage.removeItem("staff");
    navigate("/login");
  };

  const handleAdminLogout = () => {
    localStorage.removeItem("admin");
    navigate("/admin/login");
  };

  return (
    <div className={`App staff-app ${isAdminRoute ? "admin-app" : ""}`}>
      <header
        className={`staff-legacy-topbar ${isAdminRoute ? "admin-topbar" : ""}`}
      >
        <div className="staff-legacy-topbar-left">
          {isAdminRoute ? (
            <>
              <Link to="/admin/dashboard" className="brand-link">
                <h1 className="staff-legacy-title admin-title">
                  Phòng Khám Nha Khoa Hoàng Long - Admin
                </h1>
              </Link>
              <p className="staff-legacy-subtitle admin-subtitle">
                {adminName} (Quản trị hệ thống)
              </p>
            </>
          ) : (
            <>
              <h1 className="staff-legacy-title">
                Phong Kham Nha Khoa - Nhan Vien
              </h1>
              <p className="staff-legacy-subtitle">
                {staffName} ({staffRole})
              </p>
            </>
          )}
        </div>

        {isAdminRoute
          ? adminSession && (
              <button
                className="staff-legacy-logout-btn admin-logout-btn"
                onClick={handleAdminLogout}
              >
                Đăng Xuất
              </button>
            )
          : staffSession && (
              <button
                className="staff-legacy-logout-btn"
                onClick={handleStaffLogout}
              >
                Dang Xuat
              </button>
            )}
      </header>

      <main className="staff-legacy-main">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<StaffLogin />} />
          <Route path="/dashboard" element={<StaffDashboard />} />
          <Route path="/appointments" element={<Appointment />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/payments" element={<Payment />} />
          <Route path="/reports" element={<Report />} />
          <Route path="/treatments" element={<Treatment />} />
          <Route
            path="/admin"
            element={<Navigate to="/admin/login" replace />}
          />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/staffs" element={<AdminStaffs />} />
          <Route path="/admin/customers" element={<AdminCustomers />} />
          <Route
            path="/admin/*"
            element={<Navigate to="/admin/login" replace />}
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
