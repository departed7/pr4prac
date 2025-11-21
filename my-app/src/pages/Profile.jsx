import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Pages.css';

const Profile = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('info');
    const [userInfo, setUserInfo] = useState({
        full_name: '',
        email: '',
        phone: '',
        default_address: ''
    });
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (!currentUser) {
            navigate('/login');
            return;
        }
        fetchUserProfile();
        fetchOrders();
    }, [currentUser, navigate]);

    const fetchUserProfile = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/users/profile/${currentUser.userId}`);
            if (response.ok) {
                const data = await response.json();
                setUserInfo({
                    full_name: data.full_name || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    default_address: data.default_address || ''
                });
            }
        } catch (error) {
            console.log('Ошибка загрузки профиля');
        }
    };

    const fetchOrders = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/orders/user/${currentUser.userId}`);
            if (response.ok) {
                const data = await response.json();
                setOrders(data);
            }
        } catch (error) {
            console.log('Ошибка загрузки заказов');
        }
    };

    const handleSaveInfo = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await fetch(`http://localhost:5000/api/users/${currentUser.userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userInfo),
            });
            
            if (response.ok) {
                setMessage('Данные успешно сохранены');
                fetchUserProfile();
            } else {
                const errorData = await response.json();
                setError(errorData.error || 'Ошибка сохранения данных');
            }
        } catch (error) {
            setError('Ошибка соединения с сервером');
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setMessage('');

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError('Пароли не совпадают');
            setLoading(false);
            return;
        }

        if (passwordData.newPassword.length < 6) {
            setError('Пароль должен содержать минимум 6 символов');
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/users/${currentUser.userId}/password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    currentPassword: passwordData.currentPassword,
                    newPassword: passwordData.newPassword
                }),
            });
            
            if (response.ok) {
                setMessage('Пароль успешно изменен');
                setPasswordData({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                });
            } else {
                const errorData = await response.json();
                setError(errorData.error || 'Ошибка изменения пароля');
            }
        } catch (error) {
            setError('Ошибка соединения с сервером');
        } finally {
            setLoading(false);
        }
    };

    if (!currentUser) {
        return <div className="loading">Загрузка...</div>;
    }

    return (
        <div className="profile-page">
            <div className="container">
                <h1>Личный кабинет</h1>
                
                <div className="profile-tabs">
                    <button 
                        className={activeTab === 'info' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('info')}
                    >
                        Личная информация
                    </button>
                    <button 
                        className={activeTab === 'orders' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('orders')}
                    >
                        Мои заказы
                    </button>
                    <button 
                        className={activeTab === 'password' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('password')}
                    >
                        Смена пароля
                    </button>
                </div>

                {message && <div className="success-message">{message}</div>}
                {error && <div className="error-message">{error}</div>}

                {activeTab === 'info' && (
                    <div className="profile-section">
                        <h2>Личная информация</h2>
                        <form onSubmit={handleSaveInfo} className="profile-form">
                            <div className="form-group">
                                <label>ФИО:</label>
                                <input
                                    type="text"
                                    value={userInfo.full_name}
                                    onChange={(e) => setUserInfo({...userInfo, full_name: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Email:</label>
                                <input
                                    type="email"
                                    value={userInfo.email}
                                    onChange={(e) => setUserInfo({...userInfo, email: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Телефон:</label>
                                <input
                                    type="tel"
                                    value={userInfo.phone}
                                    onChange={(e) => setUserInfo({...userInfo, phone: e.target.value})}
                                />
                            </div>
                            <div className="form-group">
                                <label>Адрес доставки:</label>
                                <textarea
                                    value={userInfo.default_address}
                                    onChange={(e) => setUserInfo({...userInfo, default_address: e.target.value})}
                                    rows="3"
                                    placeholder="Введите ваш адрес для доставки"
                                />
                            </div>
                            <button type="submit" disabled={loading} className="btn-primary">
                                {loading ? 'Сохранение...' : 'Сохранить изменения'}
                            </button>
                        </form>
                    </div>
                )}

                {activeTab === 'orders' && (
                    <div className="profile-section">
                        <h2>История заказов</h2>
                        {orders.length === 0 ? (
                            <p>У вас пока нет заказов</p>
                        ) : (
                            <div className="orders-list">
                                {orders.map(order => (
                                    <div key={order.id} className="order-card">
                                        <div className="order-header">
                                            <strong>Заказ #{order.id}</strong>
                                            <span className={`order-status ${order.status}`}>
                                                {order.status === 'pending' ? 'Ожидает' : 
                                                 order.status === 'completed' ? 'Завершен' : 
                                                 order.status === 'cancelled' ? 'Отменен' : order.status}
                                            </span>
                                        </div>
                                        <div className="order-details">
                                            <p><strong>Дата создания:</strong> {new Date(order.created_at).toLocaleDateString('ru-RU')}</p>
                                            <p><strong>Дата доставки:</strong> {order.delivery_date}</p>
                                            <p><strong>Адрес:</strong> {order.delivery_address}</p>
                                            <p><strong>Сумма:</strong> {order.total_amount} ₽</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'password' && (
                    <div className="profile-section">
                        <h2>Смена пароля</h2>
                        <form onSubmit={handleChangePassword} className="password-form">
                            <div className="form-group">
                                <label>Текущий пароль:</label>
                                <input
                                    type="password"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Новый пароль:</label>
                                <input
                                    type="password"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                                    required
                                    minLength="6"
                                />
                            </div>
                            <div className="form-group">
                                <label>Подтвердите пароль:</label>
                                <input
                                    type="password"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                    required
                                    minLength="6"
                                />
                            </div>
                            <button type="submit" disabled={loading} className="btn-primary">
                                {loading ? 'Изменение...' : 'Изменить пароль'}
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;