import { Navigate, Outlet } from "react-router-dom";
import { hasRole } from "@/lib/authStorage";

/** Chặn veteran vào `/user/*` — shell do `UserLayout` cha bọc. */
export function UserOnlyLayout() {
  if (hasRole("veteran")) {
    return <Navigate to="/veteran/home" replace />;
  }
  return <Outlet />;
}
