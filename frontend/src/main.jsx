import {createRoot, hydrateRoot} from 'react-dom/client';
import App, {metadata} from './App.jsx';
import './style.css';

const path = window.location.pathname.replace(/\/$/, '') || '/';
const root = document.getElementById('root');
const app = <App path={path} />;

if (root.firstElementChild) {
  hydrateRoot(root, app);
} else {
  document.title = metadata(path)[0] + ' | Madds Technologies';
  createRoot(root).render(app);
}
