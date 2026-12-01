// src/main.jsx

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import "./i18n";
import "./theme";
import "leaflet/dist/leaflet.css";
import { UserConfigProvider } from './context/UserConfigProvider.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UserConfigProvider>
      <App />
    </UserConfigProvider>
  </StrictMode>,
);