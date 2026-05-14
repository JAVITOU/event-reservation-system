import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import NavbarComponent from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import EventList from './components/EventList';
import CreateEvent from './components/CreateEvent';
import MyBookings from './components/MyBookings';
import AdminUsers from './components/AdminUsers';
import OAuth2Callback from './components/OAuth2Callback';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  if (!token) return <Navigate to="/login" />;
  if (user?.role !== 'ROLE_ADMIN') return <Navigate to="/events" />;
  
  return children;
}

function App() {
  return (
    <Router>
      <div className="app-background">
        <NavbarComponent />
        
        <div className="content-container">
          <Routes>
            {/* Rutas públicas */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/oauth2/callback" element={<OAuth2Callback />} />
            
            {/* Rutas protegidas */}
            <Route 
              path="/events" 
              element={
                <PrivateRoute>
                  <EventList />
                </PrivateRoute>
              } 
            />
            <Route 
              path="/my-bookings" 
              element={
                <PrivateRoute>
                  <MyBookings />
                </PrivateRoute>
              } 
            />
            
            {/* Rutas solo ADMIN */}
            <Route 
              path="/create-event" 
              element={
                <AdminRoute>
                  <CreateEvent />
                </AdminRoute>
              } 
            />
            <Route 
              path="/admin/users" 
              element={
                <AdminRoute>
                  <AdminUsers />
                </AdminRoute>
              } 
            />
            
            {/* Redirección por defecto */}
            <Route path="/" element={<Navigate to="/events" />} />
            <Route path="*" element={<Navigate to="/events" />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;