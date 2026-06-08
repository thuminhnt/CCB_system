import { Navigate, Route, Routes } from "react-router-dom";
import { ForbiddenPage } from "@/shared/auth/ForbiddenPage";
import { RequireAuth } from "@/shared/auth/RequireAuth";
import { AdminLayout } from "@/layout/admin/AdminLayout";
import { AdminHomeRedirect } from "@/layout/admin/AdminHomeRedirect";
import { ChangePasswordPage } from "@/features/public/auth/ChangePasswordPage";
import { LoginPage } from "@/features/public/auth/LoginPage";
import { ResetPasswordPage } from "@/features/public/auth/ResetPasswordPage";
import { LandingPage } from "@/features/public/landing/LandingPage";
import { HistoricalEventPublicPage } from "@/features/public/history/HistoricalEventPublicPage";
import { NewsListPage } from "@/features/public/news/NewsListPage";
import { NewsArticlePage } from "@/features/public/news/NewsArticlePage";
import { SearchPage } from "@/features/public/search/SearchPage";
import { VeteransListPage } from "@/features/public/veterans/VeteransListPage";
import { VeteranDetailPage } from "@/features/public/veterans/VeteranDetailPage";
import { VeteransMapPage } from "@/features/public/veterans/VeteransMapPage";
import { EventsListPage } from "@/features/public/events/EventsListPage";
import { EventDetailPage } from "@/features/public/events/EventDetailPage";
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
import { NotificationsPage } from "@/shared/notifications/NotificationsPage";
import { CrossRoleShellLayout } from "@/shared/layout/CrossRoleShellLayout";
import { ConnectionsPage } from "@/features/admin/connections/ConnectionsPage";
import { MediaPage } from "@/features/admin/media/MediaPage";
import { AuditLogsPage } from "@/features/admin/audit-logs/AuditLogsPage";
import { UserOnlyLayout } from "@/layout/user/UserOnlyLayout";
import { VeteranLayout } from "@/layout/veteran/VeteranLayout";
import { VeteranHomeRedirect } from "@/layout/veteran/VeteranHomeRedirect";
import { ExplorePage } from "@/features/user/explore/ExplorePage";
import { HistoryPage } from "@/features/user/history/HistoryPage";
import { LibraryPage } from "@/features/user/library/LibraryPage";
import { UserConnectionsPage } from "@/features/user/connections/UserConnectionsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/history/:slug" element={<HistoricalEventPublicPage />} />
      <Route path="/news" element={<NewsListPage />} />
      <Route path="/news/:slug" element={<NewsArticlePage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/veterans/map" element={<VeteransMapPage />} />
      <Route path="/veterans/:id" element={<VeteranDetailPage />} />
      <Route path="/veterans" element={<VeteransListPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/events" element={<EventsListPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/change-password" element={<ChangePasswordPage />} />
        <Route path="/forbidden" element={<ForbiddenPage />} />
        <Route element={<CrossRoleShellLayout />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="/user" element={<UserOnlyLayout />}>
          <Route index element={<Navigate to="/user/explore" replace />} />
          <Route path="explore" element={<ExplorePage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="connections" element={<UserConnectionsPage />} />
        </Route>
        <Route element={<RequireAuth roles={["veteran"]} />}>
          <Route path="/veteran" element={<VeteranLayout />}>
            <Route index element={<VeteranHomeRedirect />} />
            <Route path="home" element={<ExplorePage />} />
            <Route path="history" element={<HistoryPage />} />
            <Route path="library" element={<LibraryPage />} />
            <Route path="connections" element={<UserConnectionsPage />} />
          </Route>
        </Route>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHomeRedirect />} />
          <Route path="profile" element={<Navigate to="/profile" replace />} />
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
            <Route path="connections" element={<ConnectionsPage />} />
            <Route path="historical-events" element={<HistoricalEventsPage />} />
            <Route path="historical-figures" element={<HistoricalFiguresPage />} />
            <Route path="articles" element={<ArticlesPage />} />
            <Route path="media" element={<MediaPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="dashboard" element={<DashboardPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
