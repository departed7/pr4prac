import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import './Header.css';

const Header = () => {
    const { currentUser, signOut } = useAuth();

    const handleLogout = () => {
        signOut();
    };

    return (
        <header className="header">
            <div className="header-container">
                <Link to="/" className="logo">
                    Империя Мармелада
                </Link>
                <nav className="nav">
                    <Link to="/catalog" className="nav-link">Каталог</Link>
                    <Link to="/other-brands" className="nav-link">Другие бренды</Link>
                    {currentUser ? (
                        <>
                            {currentUser.role === 'admin' && (
                                <Link to="/admin" className="nav-link">Админ-панель</Link>
                            )}
                            <Link to="/profile" className="nav-link">Профиль</Link>
                            <Link to="/cart" className="nav-link">Корзина</Link>
                            <button onClick={handleLogout} className="nav-link logout-btn">
                                Выйти
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-link">Войти</Link>
                            <Link to="/register" className="nav-link">Регистрация</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;