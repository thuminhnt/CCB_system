import { Navigate, Outlet, useLocation } from "react-router-dom";
import { FORBIDDEN_PATH } from "@/shared/auth/authRouting";
import { getAccessToken, getStoredUser } from "@/lib/authStorage";

type RequireAuthProps = {
  /** User phải có ít nhất một role trong list. Bỏ qua = chỉ cần đăng nhập. */
  roles?: string[];
};

export function RequireAuth({ roles }: RequireAuthProps = {}) {
  const location = useLocation();

  if (!getAccessToken()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const user = getStoredUser();

  if (roles?.length) {
    const userRoles = user?.roles ?? [];
    const allowed = roles.some((role) => userRoles.includes(role));
    if (!allowed) {
      return (
        <Navigate
          to={FORBIDDEN_PATH}
          replace
          state={{ from: location.pathname }}
        />
      );
    }
  }

  return <Outlet />;
}
