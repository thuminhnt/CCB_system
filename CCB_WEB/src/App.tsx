import { Navigate, Route, Routes } from "react-router-dom";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LoginPage } from "@/pages/auth/LoginPage";
import { PeriodsPage } from "@/pages/admin/catalog/PeriodsPage";
import { RegionsPage } from "@/pages/admin/catalog/RegionsPage";
import { TagsPage } from "@/pages/admin/catalog/TagsPage";
import { UnitsPage } from "@/pages/admin/catalog/UnitsPage";
import { DashboardPage } from "@/pages/admin/shared/DashboardPage";
import { UsersPage } from "@/pages/admin/shared/UsersPage";
import { ArticlesPage } from "@/pages/admin/cms/ArticlesPage";
import { HistoricalEventsPage } from "@/pages/admin/cms/HistoricalEventsPage";
import { HistoricalFiguresPage } from "@/pages/admin/cms/HistoricalFiguresPage";
import { CommunityEventsPage } from "@/pages/admin/events/CommunityEventsPage";
import { EventRegistrationsPage } from "@/pages/admin/events/EventRegistrationsPage";
import { VeteransPage } from "@/pages/admin/veterans/VeteransPage";
import { getAccessToken, isAdmin } from "@/lib/authStorage";

function HomeRedirect() {
  if (getAccessToken()) {
    if (isAdmin()) {
      return <Navigate to="/admin/users" replace />;
    }
    return <Navigate to="/admin/dashboard" replace />;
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
          <Route path="veterans" element={<VeteransPage />} />
          <Route path="tags" element={<TagsPage />} />
          <Route path="periods" element={<PeriodsPage />} />
          <Route path="units" element={<UnitsPage />} />
          <Route path="regions" element={<RegionsPage />} />
          <Route path="community-events" element={<CommunityEventsPage />} />
          <Route
            path="event-registrations"
            element={<EventRegistrationsPage />}
          />
          <Route path="historical-events" element={<HistoricalEventsPage />} />
          <Route path="historical-figures" element={<HistoricalFiguresPage />} />
          <Route path="articles" element={<ArticlesPage />} />
          <Route path="dashboard" element={<DashboardPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
