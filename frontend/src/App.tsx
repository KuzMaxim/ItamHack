import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { queryClient } from "@/api/client";
import { AuthProvider } from "@/contexts/AuthContext";

// Pages
import { HackathonsPage } from "@/pages/Hackathons/HackathonsPage";
import { HackathonDetailPage } from "@/pages/Hackathons/HackathonDetailPage";
import { ProfilePage } from "@/pages/Profile/ProfilePage";
import { ParticipantsPage } from "@/pages/Participants/ParticipantsPage";
import { TeamsPage } from "@/pages/Teams/TeamsPage";
import { CreateTeamPage } from "@/pages/Teams/CreateTeamPage";
import { NotificationsPage } from "@/pages/Notifications/NotificationsPage";
import { AuthPage } from "@/pages/Auth/AuthPage";
import { CasinoPage } from "@/pages/Casino/CasinoPage";
import { MarketplacePage } from "@/pages/Marketplace/MarketplacePage";
import { SettingsPage } from "@/pages/Settings/SettingsPage";
import { ItamHubPage } from "@/pages/ItamHub/ItamHubPage";
import { ItamKrakenPage } from "@/pages/ItamKraken/ItamKrakenPage";
import NotFound from "./pages/NotFound";

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HackathonsPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/hackathons/:id" element={<HackathonDetailPage />} />
            <Route path="/hackathons/:id/profile" element={<ProfilePage />} />
            <Route path="/hackathons/:id/participants" element={<ParticipantsPage />} />
            <Route path="/hackathons/:id/teams" element={<TeamsPage />} />
            <Route path="/hackathons/:id/my-team" element={<TeamsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/participants" element={<ParticipantsPage />} />
            <Route path="/teams" element={<TeamsPage />} />
            <Route path="/teams/create" element={<CreateTeamPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/casino" element={<CasinoPage />} />
            <Route path="/marketplace" element={<MarketplacePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/itamhub" element={<ItamHubPage />} />
            <Route path="/itamkraken" element={<ItamKrakenPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
