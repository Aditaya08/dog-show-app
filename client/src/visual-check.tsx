import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/geist-mono';
import { Theme } from '@astryxdesign/core/theme';
import DashboardPage from './pages/DashboardPage';
import api from './services/api';
import { dogShowAppTheme } from './themes/dog-show/dogShowAppTheme';
import './index.css';

localStorage.setItem('user', JSON.stringify({ firstName: 'Admin' }));

api.defaults.adapter = async (config) => ({
  data: [
    {
      id: 'show-1',
      showName: 'National Championship Dog Show',
      showDate: '2026-12-18',
      venue: 'City Exhibition Centre',
      city: 'Bengaluru',
      status: 'UPCOMING',
      currentEntries: 128,
    },
    {
      id: 'show-2',
      showName: 'Southern Regional Canine Association Annual Championship',
      showDate: '2026-12-20',
      venue: 'Heritage Convention Grounds',
      city: 'Chennai',
      status: 'OPEN_FOR_ENTRIES',
      currentEntries: 74,
    },
  ],
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
});

createRoot(document.getElementById('root')!).render(
  <Theme theme={dogShowAppTheme} mode="light">
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>
  </Theme>,
);
