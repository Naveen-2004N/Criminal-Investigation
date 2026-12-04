import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from '@/context/AuthContext.jsx';
import { CriminalProvider } from '@/context/CriminalContext.jsx';
import { ThemeProvider } from '@/context/ThemeContext.jsx';

if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/firebase-messaging-sw.js')
    .catch(() => {
      // Service worker registration is optional in local dev
    });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <ThemeProvider defaultTheme="dark">
    <AuthProvider>
      <CriminalProvider>
        <App />
      </CriminalProvider>
    </AuthProvider>
  </ThemeProvider>
);
