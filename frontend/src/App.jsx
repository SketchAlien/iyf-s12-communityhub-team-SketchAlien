import React from 'react';
import './App.css';

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ResponsiveUI from './ResponsiveUI';
import LoginRegister from './Auth/LoginRegister';
import PostsSection from './components/PostsSection/PostsSection';
import Home from './pages/Home';
import Profile from './Profile';

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<ResponsiveUI />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<LoginRegister />} />
        <Route path="/register" element={<LoginRegister initialIsRegister ={true} />} />
        <Route path="/posts" element={<PostsSection />} />
        <Route path="/listings" element={<PostsSection />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;