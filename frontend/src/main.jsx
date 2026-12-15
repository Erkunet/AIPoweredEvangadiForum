/**
 * Main Jsx: React interface and interaction logic.
 * Defines the module's responsibilities and public behavior.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
createRoot(document.getElementById('root')).render(<StrictMode>
    <App />
  </StrictMode>);
