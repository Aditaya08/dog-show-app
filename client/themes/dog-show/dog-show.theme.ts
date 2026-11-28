// The dog-show theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in dog-show.settings.json and the generated dog-show.settings.ts;
// change them with `astryx experimental theme editor set dog-show ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {dogShowSettings} from './dog-show.settings';

export const dogShowTheme = defineTheme({
  extends: dogShowSettings,
  name: 'dog-show',
});
