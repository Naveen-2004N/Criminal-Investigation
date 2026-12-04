import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { API_ORIGIN } from '@/services/api.js';
import { useAuth } from '@/context/AuthContext.jsx';
import { messaging, getToken, onMessage } from './firebase';

import Layout from '@/components/Layout.jsx';
import Dashboard from '@/pages/Dashboard.jsx';
import RegisterCriminal from '@/pages/RegisterCriminal.jsx';
import DetectCriminal from '@/pages/DetectCriminal.jsx';
import VideoSurveillance from '@/pages/VideoSurveillance.jsx';
import CriminalProfile from '@/pages/CriminalProfile.jsx';
import AllCriminals from '@/pages/AllCriminals.jsx';
import GenerateSketch from '@/pages/GenerateSketch.jsx';
import NotFound from '@/pages/NotFound.jsx';
import Login from '@/pages/Login.jsx';
import Register from '@/pages/Register.jsx';

const PrivateRoute = ({ children }) => {
  const { userInfo } = useAuth();
  return userInfo ? children : <Navigate to="/login" replace />;
};

function App() {
  const [token, setToken] = useState('');

  useEffect(() => {
    if (typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      getToken(messaging, {
        vapidKey: 'BAPfJYxQ4BWi39wVXXW6-BUhhR-OPFp6C11gt4qCr3UQiWK1yIZTDeSgV4yLmXOd7GKJ4grHeeQXowGcRRfHmUQ',
      })
        .then((currentToken) => {
          if (currentToken) setToken(currentToken);
        })
        .catch(() => {});
    }

    let unsubscribe = () => {};
    try {
      unsubscribe = onMessage(messaging, () => {});
    } catch {
      // Ignore if messaging is unsupported in current browser context
    }
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const scheduleNotification = async (faceName) => {
    if (!token) return;
    try {
      await axios.post(`${API_ORIGIN}/schedule-notification`, {
        message: `${faceName} is detected`,
        token,
      });
    } catch {
      // Non-blocking notification scheduling
    }
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="register-criminal" element={<RegisterCriminal />} />
          <Route path="detect" element={<DetectCriminal scheduleNotification={scheduleNotification} />} />
          <Route path="surveillance" element={<VideoSurveillance scheduleNotification={scheduleNotification} />} />
          <Route path="profile/:id" element={<CriminalProfile />} />
          <Route path="criminals" element={<AllCriminals />} />
          <Route path="generate-sketch" element={<GenerateSketch />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;
