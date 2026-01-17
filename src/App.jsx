import React from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import PlayGame from './games/PlayGame'; // The new Game Router

import Settings from './components/Settings'
import LandingPage from './components/LandingPage'
import Navbar from './components/Navbar'
import ParentDashboard from './components/ParentDashboard'
import PlayPage from './components/PlayPage'
import Login from './Login'
import Register from './Register'
import Activation from './Activation'
import ForgotPassword from './ForgotPassword'
import FloatingMessage from './components/FloatingMessage'

function App() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith('/parent-dashboard') || location.pathname.startsWith('/play/session');
  const isLandingPage = location.pathname === '/';

  return (
    <div style={{ minHeight: '100vh', background: '#f0f8ff' }}>
      {!isDashboard && <Navbar />}
      
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/play" element={<PlayPage />} /> {/* The menu */}
        <Route path="/play/session" element={<PlayGame />} /> {/* The actual game screen */}
        <Route path="/settings" element={<Settings />} />
        <Route path="/parent-dashboard" element={<ParentDashboard />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/activation" element={<Activation />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Routes>

      {isLandingPage && <FloatingMessage />}
    </div>
  )
}

export default App