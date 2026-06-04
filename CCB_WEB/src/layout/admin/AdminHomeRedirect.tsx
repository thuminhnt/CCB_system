import { Navigate } from "react-router-dom";
import { isAdmin } from "@/lib/authStorage";

export function AdminHomeRedirect() {
  return <Navigate to={isAdmin() ? "/admin/users" : "/admin/profile"} replace />;
}
