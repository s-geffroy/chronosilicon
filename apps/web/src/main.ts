import { mount } from 'svelte';
import App from './App.svelte';
// Self-hosted open fonts (OFL-1.1, @fontsource): no request to a third-party origin. Only the
// families used by the active style are downloaded by the browser (unicode-range @font-face).
import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-condensed/latin-500.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@fontsource/source-serif-4/latin-400.css';
import '@fontsource/source-serif-4/latin-600.css';
import './app.css';
import './styles.css';

const target = document.getElementById('app');
if (!target) throw new Error('#app missing');
mount(App, { target });
