import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { buildPath, loadLang, parsePath, readStoredLang } from './site';
import './styles/global.css';

// A returning Hindi reader who opens an English URL is taken to the same
// page in Hindi; an explicit /hi/ URL always wins.
const route = parsePath(window.location.pathname);
let lang = route.lang;
if (lang === 'en' && readStoredLang() === 'hi' && route.page !== '404') {
  lang = 'hi';
  const to = route.page === 'article' ? buildPath('hi', 'article', route.slug) : buildPath('hi');
  window.history.replaceState(null, '', to + window.location.hash);
}
document.documentElement.lang = lang;

loadLang(lang).finally(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
