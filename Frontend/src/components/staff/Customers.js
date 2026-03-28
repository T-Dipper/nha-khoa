import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { staffPath } from "../../constants/routes";

const getCustomerName = (booking) => {
  return (
    booking?.customerName ||
    booking?.customer ||
    booking?.patientName ||
    booking?.fullName ||
    "Khách hàng"
  );
};

const Customers = () => {
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const staffSession = localStorage.getItem("staff");
    if (!staffSession) {
      navigate(staffPath("/login"));
      return;
    }

    const loadData = async () => {
      try {
        const [bookingsRes, paymentsRes] = await Promise.all([
          axios.get("http://localhost:3000/api/bookings"),
          axios.get("http://localhost:3000/api/payments")
        ]);

        setBookings(bookingsRes.data || []);
        setPayments(paymentsRes.data || []);
      } catch {
        alert("Không thể tải dữ liệu khách hàng");
      }
    };

    loadData();
  }, [navigate]);

  const customers = useMemo(() => {
    const paymentMap = new Map();
    payments.forEach((p) => {
      const key = p.customerId || "unknown";
      if (!paymentMap.has(key)) {
        paymentMap.set(key, {
          totalPaid: 0,
          paidCount: 0,
          pendingCount: 0
        });
      }
      const entry = paymentMap.get(key);
      entry.totalPaid += Number(p.amount) || 0;
      if (p.status === "completed") {
        entry.paidCount += 1;
      } else {
        entry.pendingCount += 1;
      }
    });

    const customerMap = new Map();
    bookings.forEach((b) => {
      const key = b.customerId || `${getCustomerName(b)}_${b.phone || ""}`;
      if (!customerMap.has(key)) {
        customerMap.set(key, {
          id: b.customerId || key,
          name: getCustomerName(b),
          phone: b.phone || b.customerPhone || "-",
          lastBookingDate: b.date,
          bookingCount: 0,
          services: new Set()
        });
      }
      const customer = customerMap.get(key);
      customer.bookingCount += 1;
      if (b.service) customer.services.add(b.service);
      if (
        b.date &&
        (!customer.lastBookingDate ||
          new Date(b.date) > new Date(customer.lastBookingDate))
      ) {
        customer.lastBookingDate = b.date;
      }
    });

    return Array.from(customerMap.values())
      .map((customer) => {
        const paymentInfo = paymentMap.get(customer.id) || {
          totalPaid: 0,
          paidCount: 0,
          pendingCount: 0
        };
        return {
          ...customer,
          services: Array.from(customer.services),
          ...paymentInfo
        };
      })
      .sort((a, b) => b.bookingCount - a.bookingCount);
  }, [bookings, payments]);

  return (
    <div className="staff-page-wrap">
      <div className="staff-page-head">
        <h2>Khách Hàng Đã Đặt Lịch</h2>
        <Link to={staffPath("/dashboard")} className="staff-outline-btn">
          Quay lại Dashboard
        </Link>
      </div>

      <div className="staff-legacy-table-wrap">
        <table className="staff-legacy-table">
          <thead>
            <tr>
              <th>Khách Hàng</th>
              <th>Số Điện Thoại</th>
              <th>Số Lần Đặt Lịch</th>
              <th>Dịch Vụ</th>
              <th>Lần Gần Nhất</th>
              <th>Đã Thanh Toán</th>
              <th>Chưa Thanh Toán</th>
              <th>Tổng Tiền</th>
            </tr>
          </thead>
          <tbody>
            {customers.length > 0 ? (
              customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.name}</td>
                  <td>{customer.phone}</td>
                  <td>{customer.bookingCount}</td>
                  <td>{customer.services.join(", ") || "-"}</td>
                  <td>
                    {customer.lastBookingDate
                      ? new Date(customer.lastBookingDate).toLocaleDateString(
                          "vi-VN"
                        )
                      : "-"}
                  </td>
                  <td>{customer.paidCount}</td>
                  <td>{customer.pendingCount}</td>
                  <td>{customer.totalPaid.toLocaleString("vi-VN")} đ</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="staff-empty-cell">
                  Chưa có dữ liệu khách hàng đã đặt lịch.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Customers;
