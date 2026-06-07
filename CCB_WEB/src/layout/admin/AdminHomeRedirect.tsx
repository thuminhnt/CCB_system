import { Navigate } from "react-router-dom";
import { FORBIDDEN_PATH } from "@/shared/auth/authRouting";
import { isAdmin } from "@/lib/authStorage";

export function AdminHomeRedirect() {
  return (
    <Navigate
      to={isAdmin() ? "/admin/dashboard" : FORBIDDEN_PATH}
      replace
    />
  );
}
