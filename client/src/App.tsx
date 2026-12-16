import { Route, Routes } from "react-router-dom";
import { RequireLogin } from "./auth/RequireLogin";
import { Layout } from "./components/Layout";
import { AboutPage } from "./pages/AboutPage";
import { DashboardPage } from "./pages/DashboardPage";
import { EditorPage } from "./pages/EditorPage";
import { InvitationPage } from "./pages/InvitationPage";
import { LandingPage } from "./pages/LandingPage";
import { LoginPage } from "./pages/LoginPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { SignupPage } from "./pages/SignupPage";
import { TemplatesPage } from "./pages/TemplatesPage";
import { ThankYouPage } from "./pages/ThankYouPage";

// Every page is rendered inside <Layout>, so they all share the same navbar and footer.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public / guest side */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/i/:slug" element={<InvitationPage />} />
        <Route path="/i/:slug/thanks" element={<ThankYouPage />} />

        {/* Host side */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/editor"
          element={
            <RequireLogin>
              <EditorPage />
            </RequireLogin>
          }
        />
        <Route
          path="/dashboard"
          element={
            <RequireLogin>
              <DashboardPage />
            </RequireLogin>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
