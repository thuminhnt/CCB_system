import { Navigate, Route, Routes } from "react-router-dom";
import { ForbiddenPage } from "@/shared/auth/ForbiddenPage";
import { RequireAuth } from "@/shared/auth/RequireAuth";
import { AdminLayout } from "@/layout/admin/AdminLayout";
import { AdminHomeRedirect } from "@/layout/admin/AdminHomeRedirect";
import { LoginPage } from "@/features/public/auth/LoginPage";
import { LandingPage } from "@/features/public/landing/LandingPage";
import { ProfilePage } from "@/shared/profile/ProfilePage";
import { PeriodsPage } from "@/features/admin/periods/PeriodsPage";
import { RegionsPage } from "@/features/admin/regions/RegionsPage";
import { TagsPage } from "@/features/admin/tags/TagsPage";
import { UnitsPage } from "@/features/admin/units/UnitsPage";
import { DashboardPage } from "@/features/admin/dashboard/DashboardPage";
import { UsersPage } from "@/features/admin/users/UsersPage";
import { ArticlesPage } from "@/features/admin/articles/ArticlesPage";
import { HistoricalEventsPage } from "@/features/admin/historical-events/HistoricalEventsPage";
import { HistoricalFiguresPage } from "@/features/admin/historical-figures/HistoricalFiguresPage";
import { CommunityEventsPage } from "@/features/admin/community-events/CommunityEventsPage";
import { EventRegistrationsPage } from "@/features/admin/event-registrations/EventRegistrationsPage";
import { NotificationsPage } from "@/features/admin/notifications/NotificationsPage";
import { UserLayout } from "@/layout/user/UserLayout";
import { ExplorePage } from "@/features/user/explore/ExplorePage";
import { HistoryPage } from "@/features/user/history/HistoryPage";
import { LibraryPage } from "@/features/user/library/LibraryPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/profile" element={<Navigate to="/admin/profile" replace />} />
      <Route element={<RequireAuth />}>
        <Route path="/forbidden" element={<ForbiddenPage />} />
        <Route path="/user" element={<UserLayout />}>
          <Route index element={<Navigate to="/user/explore" replace />} />
          <Route path="explore" element={<ExplorePage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHomeRedirect />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route element={<RequireAuth roles={["admin"]} />}>
            <Route path="users" element={<UsersPage />} />
            <Route path="veterans" element={<Navigate to="/admin/users" replace />} />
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
      </Route>
    </Routes>
  );
}
