import { BrowserRouter, Routes, Route } from 'react-router-dom';
import ResponsiveUI from './ResponsiveUI';
import Home from './pages/Home';
import Profile from './Profile';
import LoginRegister from './Auth/LoginRegister';
import PostsSection from './components/PostsSection/PostsSection';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<ResponsiveUI />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<LoginRegister />} />
        <Route path="/register" element={<LoginRegister />} />
        <Route path="/posts" element={<PostsSection />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;