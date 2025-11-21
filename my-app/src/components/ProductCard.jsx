import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './ProductCard.css';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [showNotification, setShowNotification] = useState(false);

    const handleAddToCart = () => {
        addToCart(product);
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 2000);
    };

    const handleViewReviews = () => {
        navigate(`/reviews/${product.id}`);
    };

    return (
        <div className="product-card">
            <img src={product.image_url} alt={product.name} className="product-image" />
            <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div className="product-price">{product.price} ₽</div>
                <div className="product-weight">{product.weight} г</div>
                <div className="product-actions">
                    <button onClick={handleAddToCart} className="add-to-cart-btn">
                        В корзину
                    </button>
                    <button onClick={handleViewReviews} className="reviews-btn">
                        Отзывы
                    </button>
                </div>
            </div>
            {showNotification && (
                <div className="cart-notification">
                    Товар добавлен в корзину!
                </div>
            )}
        </div>
    );
};

export default ProductCard;