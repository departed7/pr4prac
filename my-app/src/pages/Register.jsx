import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './Pages.css';

const Register = () => {
    const [userFields, setUserFields] = useState({
        full_name: '',
        email: '',
        password: '',
        phone: ''
    });
    const [submitError, setSubmitError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [formErrors, setFormErrors] = useState({});
    const { signUp } = useAuth();
    const navigate = useNavigate();

    const validateForm = () => {
        const errors = {};
        
        if (!userFields.full_name.trim()) {
            errors.full_name = 'Полное имя обязательно для заполнения';
        }
        
        if (!userFields.email.trim()) {
            errors.email = 'Email обязателен для заполнения';
        } else if (!/\S+@\S+\.\S+/.test(userFields.email)) {
            errors.email = 'Введите корректный email';
        }
        
        if (!userFields.password) {
            errors.password = 'Пароль обязателен для заполнения';
        } else if (userFields.password.length < 6) {
            errors.password = 'Пароль должен содержать минимум 6 символов';
        }
        
        if (userFields.phone && !/^[\+]?[0-9\s\-\(\)]+$/.test(userFields.phone)) {
            errors.phone = 'Введите корректный номер телефона';
        }
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const updateField = (e) => {
        const { name, value } = e.target;
        setUserFields({
            ...userFields,
            [name]: value
        });
        
        if (formErrors[name]) {
            setFormErrors({
                ...formErrors,
                [name]: ''
            });
        }
    };

    const handleRegistration = async (e) => {
        e.preventDefault();
        setSubmitError('');
        
        if (!validateForm()) {
            return;
        }

        setIsProcessing(true);

        const result = await signUp(userFields);
        
        if (result.success) {
            navigate('/catalog');
        } else {
            setSubmitError(result.message);
        }
        setIsProcessing(false);
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <h1>Создание аккаунта</h1>
                <form onSubmit={handleRegistration} className="auth-form" noValidate>
                    <div className="form-group">
                        <label htmlFor="full_name">Полное имя</label>
                        <input
                            id="full_name"
                            type="text"
                            name="full_name"
                            value={userFields.full_name}
                            onChange={updateField}
                            required
                            placeholder="Иванов Иван Иванович"
                            className={formErrors.full_name ? 'error' : ''}
                        />
                        {formErrors.full_name && <div className="error-message">{formErrors.full_name}</div>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={userFields.email}
                            onChange={updateField}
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
                            name="password"
                            value={userFields.password}
                            onChange={updateField}
                            required
                            placeholder="Минимум 6 символов"
                            minLength="6"
                            className={formErrors.password ? 'error' : ''}
                        />
                        {formErrors.password && <div className="error-message">{formErrors.password}</div>}
                    </div>
                    <div className="form-group">
                        <label htmlFor="phone">Номер телефона</label>
                        <input
                            id="phone"
                            type="tel"
                            name="phone"
                            value={userFields.phone}
                            onChange={updateField}
                            placeholder="+7 (999) 999-99-99"
                            className={formErrors.phone ? 'error' : ''}
                        />
                        {formErrors.phone && <div className="error-message">{formErrors.phone}</div>}
                    </div>
                    {submitError && <div className="error-message">{submitError}</div>}
                    <button type="submit" disabled={isProcessing} className="btn-primary">
                        {isProcessing ? 'Создаем аккаунт...' : 'Создать аккаунт'}
                    </button>
                </form>
                <p className="auth-link">
                    Уже зарегистрированы? <Link to="/login">Войти в систему</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;