import { Navigate } from "react-router-dom";
import { FORBIDDEN_PATH } from "@/shared/auth/authRouting";
import { hasRole } from "@/lib/authStorage";

export function VeteranHomeRedirect() {
  return (
    <Navigate
      to={hasRole("veteran") ? "/veteran/home" : FORBIDDEN_PATH}
      replace
    />
  );
}
