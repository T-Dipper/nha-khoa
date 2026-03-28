import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import axios from "axios";
import App from "./App";
import "./assets/global.css";
import reportWebVitals from "./reportWebVitals";

axios.interceptors.request.use((config) => {
  const customerSession = JSON.parse(localStorage.getItem("user") || "null");
  const staffSession = JSON.parse(localStorage.getItem("staff") || "null");
  const adminSession = JSON.parse(localStorage.getItem("admin") || "null");
  const token = adminSession?.token || staffSession?.token || customerSession?.token;

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

reportWebVitals();
