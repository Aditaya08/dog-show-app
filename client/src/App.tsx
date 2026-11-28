import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '@astryxdesign/core/AppShell';
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { TopNav, TopNavHeading } from '@astryxdesign/core/TopNav';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { HStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { CalendarDays, ClipboardList, LayoutDashboard, PawPrint, Trophy } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ShowDetailsPage from './pages/ShowDetailsPage';
import DogListPage from './pages/DogListPage';
import AwardJudgingPage from './pages/AwardJudgingPage';
import ShowResultsPage from './pages/ShowResultsPage';
import { showService } from './services/showService';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function CynoraShell() {
  const { pathname } = useLocation();
  const { showId } = useParams<{ showId: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isDashboard = pathname === '/dashboard';
  const [showContext, setShowContext] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (!showId) return;

    let isCurrent = true;
    showService.getShowById(showId).then(
      (show) => {
        if (isCurrent) setShowContext({ id: showId, name: show.showName.trim() });
      },
      () => {
        if (isCurrent) setShowContext(null);
      },
    );

    return () => { isCurrent = false; };
  }, [showId]);

  // Match the route before displaying metadata, including the render before effect cleanup.
  const showName = (showContext?.id === showId && showContext?.name) || 'Current show';
  const currentPage = pathname === `/show/${showId}/dogs` ? 'Entries'
    : pathname === `/show/${showId}/awards` ? 'Judging'
    : pathname === `/show/${showId}/results` ? 'Results'
    : 'Overview';

  return (
    <AppShell
      height="auto"
      variant="surface"
      sideNav={(
        <SideNav
          aria-label="Cynora workspace"
          header={(
            <SideNavHeading
              heading="Cynora"
              subheading="The art of canine competition"
              headingHref="/dashboard"
              icon={<Icon icon={PawPrint} size="md" />}
            />
          )}
        >
          <SideNavSection title="Workspace">
            <SideNavItem
              label="Shows"
              icon={<Icon icon={CalendarDays} size="sm" />}
              isSelected={isDashboard}
              onClick={() => navigate('/dashboard')}
            />
          </SideNavSection>
          {showId && (
            <SideNavSection title="Current show" subtitle={showName === 'Current show' ? undefined : showName}>
              <SideNavItem
                label="Overview"
                icon={<Icon icon={LayoutDashboard} size="sm" />}
                isSelected={pathname === `/show/${showId}`}
                onClick={() => navigate(`/show/${showId}`)}
              />
              <SideNavItem
                label="Entries"
                icon={<Icon icon={CalendarDays} size="sm" />}
                isSelected={pathname === `/show/${showId}/dogs`}
                onClick={() => navigate(`/show/${showId}/dogs`)}
              />
              <SideNavItem
                label="Judging"
                icon={<Icon icon={Trophy} size="sm" />}
                isSelected={pathname === `/show/${showId}/awards`}
                onClick={() => navigate(`/show/${showId}/awards`)}
              />
              {(user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN') && (
                <SideNavItem
                  label="Results"
                  icon={<Icon icon={ClipboardList} size="sm" />}
                  isSelected={pathname === `/show/${showId}/results`}
                  onClick={() => navigate(`/show/${showId}/results`)}
                />
              )}
            </SideNavSection>
          )}
        </SideNav>
      )}
      topNav={(
        <TopNav
          label="Cynora primary navigation"
          heading={<TopNavHeading heading={showId ? showName : 'Shows'} subheading={showId ? currentPage : undefined} />}
          endContent={(
            <HStack gap={2} vAlign="center" wrap="wrap">
              {user?.username && <Text color="secondary" maxLines={1}>{user.username}</Text>}
              <Button
                label="Sign out"
                variant="ghost"
                size="sm"
                onClick={logout}
              />
            </HStack>
          )}
        />
      )}
    >
      <Outlet />
    </AppShell>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute><CynoraShell /></ProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/show/:showId" element={<ShowDetailsPage />} />
            <Route path="/show/:showId/dogs" element={<DogListPage />} />
            <Route path="/show/:showId/awards" element={<AwardJudgingPage />} />
            <Route path="/show/:showId/results" element={<ShowResultsPage />} />
          </Route>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </Router>
    </AuthProvider>
  );
}

export default App;
