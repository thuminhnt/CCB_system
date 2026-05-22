import { Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LoginPage } from "@/pages/auth/LoginPage";
import { DashboardPlaceholder } from "@/pages/admin/shared/DashboardPlaceholder";
import { UsersPage } from "@/pages/admin/shared/UsersPage";
import { getAccessToken, isAdmin } from "@/lib/authStorage";

function HomeRedirect() {
  if (getAccessToken() && isAdmin()) {
    return <Navigate to="/admin/users" replace />;
  }
  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="users" replace />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="dashboard" element={<DashboardPlaceholder />} />
        </Route>
      </Route>
    </Routes>
  );
}
