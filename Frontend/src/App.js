import {
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
} from "react-router-dom";
import "./App.css";

import Booking from "./components/customer/Booking";
import CustomerDashboard from "./components/customer/CustomerDashboard";
import CustomerLogin from "./components/customer/CustomerLogin";
import CustomerRegister from "./components/customer/CustomerRegister";
import Doctors from "./components/customer/Doctors";
import MyAppointments from "./components/customer/MyAppointments";
import MyPayments from "./components/customer/MyPayments";
import MyTreatments from "./components/customer/MyTreatments";
import Services from "./components/customer/Services";

import Appointment from "./components/staff/Appointment";
import Customers from "./components/staff/Customers";
import Payment from "./components/staff/Payment";
import Report from "./components/staff/Report";
import StaffDashboard from "./components/staff/StaffDashboard";
import StaffLogin from "./components/staff/StaffLogin";
import Treatment from "./components/staff/Treatment";

import { isStaffOnly, staffPath } from "./constants/routes";

function CustomerLayout() {
  const navigate = useNavigate();
  const session = JSON.parse(localStorage.getItem("user") || "null");
  const customerName =
    session?.user?.fullName ||
    `${session?.user?.firstName || ""} ${session?.user?.lastName || ""}`.trim() ||
    "quý khách";

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="App">
      <header className="customer-topbar">
        <div className="customer-topbar-left">
          <Link to="/" className="brand-link">
            <h1 className="brand-title">Phòng Khám Nha Khoa Hoàng Long</h1>
          </Link>
          <p className="brand-subtitle">Xin chào, {customerName}</p>
        </div>
        <div className="customer-topbar-right">
          {session ? (
            <button className="topbar-auth-btn" onClick={handleLogout}>
              Đăng Xuất
            </button>
          ) : (
            <Link to="/login" className="topbar-auth-btn">
              Đăng Nhập
            </Link>
          )}
        </div>
      </header>

      <main className="customer-main-area">
        <Routes>
          <Route path="/" element={<CustomerDashboard />} />
          <Route path="/login" element={<CustomerLogin />} />
          <Route path="/register" element={<CustomerRegister />} />
          <Route path="/services" element={<Services />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/appointments" element={<MyAppointments />} />
          <Route path="/payments" element={<MyPayments />} />
          <Route path="/treatments" element={<MyTreatments />} />
          <Route path="*" element={<CustomerDashboard />} />
        </Routes>
      </main>
    </div>
  );
}

function StaffLayout() {
  const navigate = useNavigate();
  const staffSession = JSON.parse(localStorage.getItem("staff") || "null");
  const staffName = staffSession?.staff?.name || "";
  const staffRole = staffSession?.staff?.role || "Lễ tân (Kế toán)";

  const handleStaffLogout = () => {
    localStorage.removeItem("staff");
    navigate(staffPath("/login"));
  };

  return (
    <div className="App staff-app">
      <header className="staff-legacy-topbar">
        <div className="staff-legacy-topbar-left">
          <Link to={staffPath("/dashboard")} className="brand-link">
            <h1 className="staff-legacy-title">
              Phòng Khám Nha Khoa Hoàng Long - Nhân Viên
            </h1>
          </Link>
          <p className="staff-legacy-subtitle">
            {staffName} ({staffRole})
          </p>
        </div>

        {staffSession && (
          <button
            className="staff-legacy-logout-btn"
            onClick={handleStaffLogout}
          >
            Đăng Xuất
          </button>
        )}
      </header>

      <main className="staff-legacy-main">
        <Routes>
          <Route
            path="/"
            element={<Navigate to={staffPath("/login")} replace />}
          />
          <Route path={staffPath("/login")} element={<StaffLogin />} />
          <Route path={staffPath("/dashboard")} element={<StaffDashboard />} />
          <Route path={staffPath("/appointments")} element={<Appointment />} />
          <Route path={staffPath("/customers")} element={<Customers />} />
          <Route path={staffPath("/payments")} element={<Payment />} />
          <Route path={staffPath("/reports")} element={<Report />} />
          <Route path={staffPath("/treatments")} element={<Treatment />} />
          <Route
            path="*"
            element={<Navigate to={staffPath("/login")} replace />}
          />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  const location = useLocation();
  const isStaffApp = isStaffOnly || location.pathname.startsWith("/staff");
  return isStaffApp ? <StaffLayout /> : <CustomerLayout />;
}

export default App;
