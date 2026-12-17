import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { BASE, paths } from "@/lib/paths";
import { AppShell } from "@/components/layout/AppShell";
import { DashboardPage } from "@/pages/DashboardPage";
import { ExploreProductsPage } from "@/pages/ExploreProductsPage";
import { PriceTrendsPage } from "@/pages/PriceTrendsPage";
import { ComparePage } from "@/pages/ComparePage";
import { NewsPage } from "@/pages/NewsPage";
import { LiveDisruptionPage } from "@/pages/LiveDisruptionPage";
import { MySpacePage } from "@/pages/MySpacePage";
import { InrityAiPage } from "@/pages/InrityAiPage";
import { AccountLayout } from "@/components/account/AccountLayout";
import { ProfilePage } from "@/pages/account/ProfilePage";
import { ChangePasswordPage } from "@/pages/account/ChangePasswordPage";
import { ManageSubscriptionPage } from "@/pages/account/ManageSubscriptionPage";

/** Old panel product page `/price-trend-dashboard/<slug>` -> `/price-trends/<slug>` here. */
function OldProductRedirect() {
  const { slug } = useParams();
  return <Navigate to={slug ? paths.product(slug) : paths.explore} replace />;
}

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path={`${BASE}/index`} element={<DashboardPage />} />
        <Route path={`${BASE}/explore-products`} element={<ExploreProductsPage />} />
        <Route path={`${BASE}/price-trends`} element={<PriceTrendsPage />} />
        <Route path={`${BASE}/price-trends/:slug`} element={<OldProductRedirect />} />
        <Route path={`${BASE}/compare`} element={<ComparePage />} />
        <Route path={`${BASE}/news`} element={<NewsPage />} />
        <Route path={`${BASE}/live-disruption`} element={<LiveDisruptionPage />} />
        <Route path={`${BASE}/my-workspace`} element={<MySpacePage />} />
        <Route path={`${BASE}/claight-agent`} element={<InrityAiPage />} />
        <Route path={`${BASE}/account`} element={<AccountLayout />}>
          <Route index element={<Navigate to={paths.profile} replace />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="change-password" element={<ChangePasswordPage />} />
          <Route path="manage-subscription" element={<ManageSubscriptionPage />} />
        </Route>
      </Route>
      {/*
        "Try New Dashboard" in the existing user panel keeps the route as it is, so the old panel's own paths
        land on the matching screen here (anything else falls through to Explore Products).
      */}
      <Route path="/dashboard/index" element={<Navigate to={paths.home} replace />} />
      <Route path="/dashboard/profile" element={<Navigate to={paths.profile} replace />} />
      <Route path="/dashboard/change-password" element={<Navigate to={paths.changePassword} replace />} />
      <Route path="/dashboard/managesubscription" element={<Navigate to={paths.manageSubscription} replace />} />
      <Route path="/dashboard/pricetrend" element={<Navigate to={paths.explore} replace />} />
      <Route path="/price-trend-dashboard/:slug" element={<OldProductRedirect />} />
      <Route path="*" element={<Navigate to={paths.explore} replace />} />
    </Routes>
  );
}
