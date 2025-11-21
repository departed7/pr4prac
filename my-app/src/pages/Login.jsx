import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './Pages.css';

const Login = () => {
    const [emailInput, setEmailInput] = useState('');
    const [passwordInput, setPasswordInput] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formErrors, setFormErrors] = useState({});
    const { signIn } = useAuth();
    const navigate = useNavigate();

    const validateForm = () => {
        const errors = {};
        
        if (!emailInput.trim()) {
            errors.email = 'Email обязателен для заполнения';
        } else if (!/\S+@\S+\.\S+/.test(emailInput)) {
            errors.email = 'Введите корректный email';
        }
        
        if (!passwordInput) {
            errors.password = 'Пароль обязателен для заполнения';
        }
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        
        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        const result = await signIn(emailInput, passwordInput);
        
        if (result.success) {
            navigate('/catalog');
        } else {
            setErrorMsg(result.message);
        }
        setIsSubmitting(false);
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <h1>Вход в магазин</h1>
                <form onSubmit={handleFormSubmit} className="auth-form" noValidate>
                    <div className="form-group">
                        <label htmlFor="email">Электронная почта</label>
                        <input
                            id="email"
                            type="email"
                            value={emailInput}
                            onChange={(e) => {
                                setEmailInput(e.target.value);
                                if (formErrors.email) {
                                    setFormErrors({...formErrors, email: ''});
                                }
                            }}
                            required
                            placeholder="your@email.com"
                            className={formErrors.email ? 'error' : ''}
                        />
                        {formErrors.email && <div className="error-message">{formErrors.email}</div>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Пароль</label>
                        <input
                            id="password"
                            type="password"
                            value={passwordInput}
                            onChange={(e) => {
                                setPasswordInput(e.target.value);
                                if (formErrors.password) {
                                    setFormErrors({...formErrors, password: ''});
                                }
                            }}
                            required
                            placeholder="Введите пароль"
                            className={formErrors.password ? 'error' : ''}
                        />
                        {formErrors.password && <div className="error-message">{formErrors.password}</div>}
                    </div>
                    {errorMsg && <div className="error-message">{errorMsg}</div>}
                    <button type="submit" disabled={isSubmitting} className="btn-primary">
                        {isSubmitting ? 'Выполняется вход...' : 'Войти'}
                    </button>
                </form>
                <p className="auth-link">
                    Еще нет аккаунта? <Link to="/register">Создать аккаунт</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;