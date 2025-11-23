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
import EditPaqueteForm from './Pages/Forms/EditPaqueteForm';
import CreateLocalizacionForm from './Pages/Forms/CreateLocalizacionForm';
import AdminPanel from './Pages/Admin/AdminPanel';
import { ThemeProvider } from './context/ThemeContext';

import './App.css';


function App() {
  return (
    <ThemeProvider>
      <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/home" element={<Home />} />
        <Route path="/paquete/:id" element={<PackageDetails />} />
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
          path="/paquete/:id/edit"
          element={
            <ProtectedRoute>
              <EditPaqueteForm />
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
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/home" />} />
      </Routes>
      <Footer />
    </Router>
    </ThemeProvider>
  );
}

export default App;
