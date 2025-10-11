// src/App.jsx
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "./lib/firebase";

// Shared Components
import Layout from "./shared/Layout";
import Loading from "./shared/Loading";
import ProtectedRoute from "./shared/ProtectedRoute";

// -------------------- ADMIN --------------------
import AdminLogin from "./routes/admin/AdminLogin";
import Dashboard from "./routes/admin/Dashboard";
import DriversCRUD from "./routes/admin/DriversCRUD";
import BusesCRUD from "./routes/admin/BusesCRUD";
import RoutesCRUD from "./routes/admin/RoutesCRUD";
import LogsViewer from "./routes/admin/LogsViewer";
import BookingsList from "./routes/admin/BookingsList"; // <-- Import your bookings page

// -------------------- DRIVER --------------------
import DriverDashboard from "./routes/driver/DriverDashboard";
import DriverRegister from "./routes/driver/DriverRegister";
import DriverLogin from "./routes/driver/DriverLogin";
import PostBus from "./routes/driver/PostBus";

// -------------------- USER --------------------
import Home from "./routes/user/Home";
import Search from "./routes/user/Search";
import Results from "./routes/user/Results";
import Login from "./routes/user/Login";
import Register from "./routes/user/Register";
import MyBookings from "./routes/user/MyBookings";
import BookBus from "./routes/user/BookBus";
import BookingSuccess from "./routes/user/BookingSuccess";

export default function App() {
  const [user, loading] = useAuthState(auth);

  // Show loading spinner while Firebase checks auth state
  if (loading) return <Loading />;

  return (
    <Layout>
      <Routes>
        {/* -------------------- USER ROUTES -------------------- */}
        <Route path="/" element={<Home />} />
        <Route path="/search" element={<Search />} />
        <Route path="/results" element={<Results />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/my-bookings" element={<MyBookings />} />

        {/* -------------------- BOOKING FLOW -------------------- */}
        <Route path="/book/:busId" element={<BookBus />} />
        <Route path="/booking/success" element={<BookingSuccess />} />

        {/* -------------------- ADMIN ROUTES -------------------- */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin" user={user}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute role="admin" user={user}>
              <BookingsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/drivers"
          element={
            <ProtectedRoute role="admin" user={user}>
              <DriversCRUD />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/buses"
          element={
            <ProtectedRoute role="admin" user={user}>
              <BusesCRUD />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/routes"
          element={
            <ProtectedRoute role="admin" user={user}>
              <RoutesCRUD />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/logs"
          element={
            <ProtectedRoute role="admin" user={user}>
              <LogsViewer />
            </ProtectedRoute>
          }
        />

        {/* -------------------- DRIVER ROUTES -------------------- */}
        <Route path="/driver/login" element={<DriverLogin />} />
        <Route path="/driver/register" element={<DriverRegister />} />
        <Route path="/driver/post-bus" element={<PostBus />} />
        <Route
          path="/driver/dashboard"
          element={
            <ProtectedRoute role="driver" user={user}>
              <DriverDashboard />
            </ProtectedRoute>
          }
        />

        {/* -------------------- FALLBACK -------------------- */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}
