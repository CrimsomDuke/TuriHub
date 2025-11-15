import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Pages/Login';
import Register from './Pages/Register';
import Home from './Pages/Home';
import PackageDetails from './Pages/PackageDetail';
import Footer from './components/Footer';
import GuiaForm from './Pages/Forms/GuiaForm';



import './App.css';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/home" element={<Home />} />
        <Route path="/paquete/:id" element={<PackageDetails />} />
        <Route path="/guia/form" element={<GuiaForm />} />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
      <Footer />
    </Router>
  );
}

export default App;
