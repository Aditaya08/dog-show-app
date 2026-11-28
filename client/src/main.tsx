import './index.css';
import React from 'react';
import ReactDOM from 'react-dom/client';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/geist-mono';
import './astryx-themes';
import { Theme } from '@astryxdesign/core/theme';
import { dogShowAppTheme } from './themes/dog-show/dogShowAppTheme';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Theme theme={dogShowAppTheme} mode="light">
      <App />
    </Theme>
  </React.StrictMode>,
);
