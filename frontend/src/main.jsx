import {createRoot, hydrateRoot} from 'react-dom/client';
import App, {metadata} from './App.jsx';
import './style.css';

const requestedPath = window.location.pathname.replace(/\/$/, '') || '/';
const path = window.location.hostname.toLowerCase() === 'workspace.maddsofficial.com' && requestedPath === '/' ? '/workspace' : requestedPath;
const root = document.getElementById('root');
const app = <App path={path} />;

if (root.firstElementChild) {
  hydrateRoot(root, app);
} else {
  document.title = metadata(path)[0] + ' | Madds Technologies';
  createRoot(root).render(app);
}
