import React from "react";
import { Navigate } from "react-router-dom";
import Loading from "./Loading";

export default function ProtectedRoute({ role, user, children }) {
  // Admin login via Firestore session
  const adminEmail = localStorage.getItem("adminEmail");

  if (role === "admin" && adminEmail) return children;

  if (!user) return <Navigate to={`/${role}/login`} />;

  // Existing auth user role check
  if (role && user?.uid) {
    // You can keep Firestore check here if needed
    return children;
  }

  return <Navigate to="/" />;
}
