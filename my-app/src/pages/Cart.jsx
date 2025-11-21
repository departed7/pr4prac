import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Pages.css';

const Cart = () => {
    const { cartItems, removeFromCart, updateQuantity, clearCart, getTotalPrice } = useCart();
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [showCheckoutForm, setShowCheckoutForm] = useState(false);
    const [orderData, setOrderData] = useState({
        delivery_address: '',
        delivery_date: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    const handleCheckoutClick = () => {
        if (!currentUser) {
            navigate('/login');
            return;
        }
        
        if (currentUser.role === 'admin') {
            alert('Администратор не может оформлять заказы');
            return;
        }
        
        setShowCheckoutForm(true);
    };

    const handleOrderSubmit = async (e) => {
        e.preventDefault();
        setError('');
        
        const today = new Date().toISOString().split('T')[0];
        if (orderData.delivery_date < today) {
            setError('Дата доставки не может быть меньше текущей даты');
            return;
        }

        if (!orderData.delivery_address.trim()) {
            setError('Введите адрес доставки');
            return;
        }

        if (cartItems.length === 0) {
            setError('Корзина пуста');
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('http://localhost:5000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: currentUser.userId,
                    total_amount: getTotalPrice(),
                    delivery_address: orderData.delivery_address,
                    delivery_date: orderData.delivery_date,
                    items: cartItems
                }),
            });

            if (response.ok) {
                alert('Заказ успешно оформлен!');
                clearCart();
                setShowCheckoutForm(false);
                setOrderData({ delivery_address: '', delivery_date: '' });
                navigate('/profile');
            } else {
                const errorData = await response.json();
                setError(errorData.error || 'Ошибка при оформлении заказа');
            }
        } catch (error) {
            setError('Ошибка соединения с сервером');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (cartItems.length === 0) {
        return (
            <div className="cart-page">
                <div className="container">
                    <h1>Корзина</h1>
                    <div className="empty-cart">
                        <p>Ваша корзина пуста</p>
                        <button onClick={() => navigate('/catalog')} className="btn-primary">
                            Перейти к покупкам
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <div className="container">
                <h1>Корзина</h1>
                
                {!showCheckoutForm ? (
                    <>
                        <div className="cart-items">
                            {cartItems.map(item => (
                                <div key={item.id} className="cart-item">
                                    <img src={item.image_url} alt={item.name} className="cart-item-image" />
                                    <div className="cart-item-details">
                                        <h3>{item.name}</h3>
                                        <p className="cart-item-price">{item.price} ₽</p>
                                        <p className="cart-item-weight">{item.weight} г</p>
                                    </div>
                                    <div className="cart-item-controls">
                                        <div className="quantity-controls">
                                            <button 
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                disabled={item.quantity <= 1}
                                            >
                                                -
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                                                +
                                            </button>
                                        </div>
                                        <button 
                                            onClick={() => removeFromCart(item.id)}
                                            className="remove-btn"
                                        >
                                            Удалить
                                        </button>
                                    </div>
                                    <div className="cart-item-total">
                                        {(item.price * item.quantity).toFixed(2)} ₽
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="cart-summary">
                            <div className="total-price">
                                Итого: {getTotalPrice().toFixed(2)} ₽
                            </div>
                            <div className="cart-actions">
                                <button onClick={clearCart} className="btn-secondary">
                                    Очистить корзину
                                </button>
                                <button onClick={handleCheckoutClick} className="btn-primary">
                                    Оформить заказ
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="checkout-form">
                        <h2>Оформление заказа</h2>
                        {error && <div className="error-message">{error}</div>}
                        <form onSubmit={handleOrderSubmit}>
                            <div className="form-group">
                                <label>Адрес доставки:</label>
                                <textarea
                                    value={orderData.delivery_address}
                                    onChange={(e) => setOrderData({...orderData, delivery_address: e.target.value})}
                                    required
                                    rows="3"
                                    placeholder="Введите полный адрес доставки"
                                />
                            </div>
                            <div className="form-group">
                                <label>Дата доставки:</label>
                                <input
                                    type="date"
                                    value={orderData.delivery_date}
                                    onChange={(e) => setOrderData({...orderData, delivery_date: e.target.value})}
                                    required
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div className="order-summary">
                                <h4>Состав заказа:</h4>
                                {cartItems.map(item => (
                                    <div key={item.id} className="order-summary-item">
                                        <span>{item.name}</span>
                                        <span>{item.quantity} × {item.price} ₽ = {(item.quantity * item.price).toFixed(2)} ₽</span>
                                    </div>
                                ))}
                                <div className="order-total">
                                    <strong>Итого: {getTotalPrice().toFixed(2)} ₽</strong>
                                </div>
                            </div>
                            <div className="checkout-actions">
                                <button 
                                    type="button" 
                                    onClick={() => setShowCheckoutForm(false)}
                                    className="btn-secondary"
                                >
                                    Назад
                                </button>
                                <button type="submit" disabled={isSubmitting} className="btn-primary">
                                    {isSubmitting ? 'Оформляем заказ...' : 'Подтвердить заказ'}
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;