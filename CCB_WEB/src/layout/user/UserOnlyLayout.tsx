import { Navigate } from "react-router-dom";
import { UserLayout } from "@/layout/user/UserLayout";
import { hasRole } from "@/lib/authStorage";

/** Shell người dùng thường — veteran dùng `/veteran/*`. */
export function UserOnlyLayout() {
  if (hasRole("veteran")) {
    return <Navigate to="/veteran/home" replace />;
  }
  return <UserLayout />;
}
