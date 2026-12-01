import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Profile from './pages/Profile';
import Listings from './pages/Listings';
import Comments from './pages/Comments';
import './ResponsiveUI.css';

function App() {
  return (
    <div className="rentsmart-app">
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/comments" element={<Comments />} />
      </Routes>
    </BrowserRouter>
    </div>
  );
}

export default App;