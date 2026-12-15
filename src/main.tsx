import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Ensures iOS/iPadOS Safari triggers CSS :active press-and-hold states reliably on touch taps
if (typeof document !== 'undefined') {
  document.addEventListener('touchstart', () => {}, {passive: true});
}

createRoot(document.getElementById('root')!).render(<App />);
