import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Spin, Result } from "antd";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isAdmin, isManager, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  const allowed = adminOnly ? isAdmin : isAdmin || isManager;

  if (!allowed) {
    return (
      <Result
        status="403"
        title="403"
        subTitle="წვდომა აკრძალულია — ეს გვერდი ხელმისაწვდომია მხოლოდ ადმინისტრატორისთვის."
      />
    );
  }

  return children;
}
