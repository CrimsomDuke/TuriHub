import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Pages/Login';
import Register from './Pages/Register';
import Home from './Pages/Home';
import PackageDetails from './Pages/PackageDetail';
import Footer from './components/Footer';
import GuiaForm from './Pages/Forms/GuiaForm';
import ProtectedRoute from './components/ProtectedRoute';
import HomeGuia from './Pages/Guia/HomeGuia';
import CreateFormPaquete from './Pages/Forms/CreatePaqueteForm'; 
import CreateLocalizacionForm from './Pages/Forms/CreateLocalizacionForm'; 
import { ThemeProvider } from './context/ThemeContext';

import './App.css';


function App() {
  return (
    <ThemeProvider>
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
        <Route
        path="/guia/home"
        element={
          <ProtectedRoute>
            <HomeGuia/>
          </ProtectedRoute>
        }
        />
        <Route
          path="/guia/paquete"
          element={
            <ProtectedRoute>
              <CreateFormPaquete />
            </ProtectedRoute>
          }
        />
        <Route
        path='/localizacion'
        element={
          <ProtectedRoute>
            <CreateLocalizacionForm/>
          </ProtectedRoute>
        }
        >

        </Route>
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
      <Footer />
    </Router>
    </ThemeProvider>
  );
}

export default App;
