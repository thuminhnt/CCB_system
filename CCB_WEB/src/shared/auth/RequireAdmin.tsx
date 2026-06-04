import { Navigate, Outlet } from "react-router-dom";
import { getAccessToken, isAdmin } from "@/lib/authStorage";

export function RequireAdmin() {
  if (!getAccessToken()) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin()) {
    return <Navigate to="/admin/profile" replace />;
  }
  return <Outlet />;
}
