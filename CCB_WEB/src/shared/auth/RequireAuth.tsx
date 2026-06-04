import { Navigate, Outlet } from "react-router-dom";
import { getAccessToken, isAdmin } from "@/lib/authStorage";

export function RequireAuth() {
  if (!getAccessToken()) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin()) {
    return <Navigate to="/login" replace state={{ error: "admin_required" }} />;
  }
  return <Outlet />;
}
