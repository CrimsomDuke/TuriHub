import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Pages/Login';
import Register from './Pages/Register';
import Home from './Pages/Home';
import PackageDetails from './Pages/PackageDetail';
import Footer from './components/Footer';
import GuiaForm from './Pages/Forms/GuiaForm';
import ProtectedRoute from './components/ProtectedRoute';

import './App.css';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route 
          path="/home" 
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/paquete/:id" 
          element={
            <ProtectedRoute>
              <PackageDetails />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/guia/form" 
          element={
            <ProtectedRoute>
              <GuiaForm />
            </ProtectedRoute>
          } 
        />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
