import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Catalog from './pages/Catalog';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import Cart from './pages/Cart';
import Reviews from './pages/Reviews';
import OtherProducts from './pages/OtherProducts';
import './App.css';

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <Router>
                    <div className="App">
                        <Header />
                        <main>
                            <Routes>
                                <Route path="/" element={<Catalog />} />
                                <Route path="/catalog" element={<Catalog />} />
                                <Route path="/other-brands" element={<OtherProducts />} />
                                <Route path="/login" element={<Login />} />
                                <Route path="/register" element={<Register />} />
                                <Route path="/profile" element={<Profile />} />
                                <Route path="/admin" element={<AdminPanel />} />
                                <Route path="/cart" element={<Cart />} />
                                <Route path="/reviews/:productId" element={<Reviews />} />
                            </Routes>
                        </main>
                    </div>
                </Router>
            </CartProvider>
        </AuthProvider>
    );
}

export default App;