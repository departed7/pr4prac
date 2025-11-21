import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams } from 'react-router-dom';
import './Pages.css';

const Reviews = () => {
    const { productId } = useParams();
    const { currentUser } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [submitLoading, setSubmitLoading] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, [productId]);

    const fetchReviews = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/reviews/product/${productId}`);
            if (response.ok) {
                const data = await response.json();
                setReviews(data);
            } else {
                setError('Ошибка загрузки отзывов');
            }
        } catch (error) {
            setError('Ошибка соединения с сервером');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        
        if (!currentUser) {
            setError('Для оставления отзыва необходимо авторизоваться');
            return;
        }

        if (!newReview.comment.trim()) {
            setError('Введите комментарий');
            return;
        }

        setSubmitLoading(true);
        setError('');

        try {
            const response = await fetch('http://localhost:5000/api/reviews', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: currentUser.userId,
                    product_id: parseInt(productId),
                    rating: newReview.rating,
                    comment: newReview.comment.trim()
                }),
            });

            if (response.ok) {
                setNewReview({ rating: 5, comment: '' });
                fetchReviews();
            } else {
                const errorData = await response.json();
                setError(errorData.error || 'Ошибка отправки отзыва');
            }
        } catch (error) {
            setError('Ошибка соединения с сервером');
        } finally {
            setSubmitLoading(false);
        }
    };

    if (loading) return <div className="loading">Загрузка отзывов...</div>;

    return (
        <div className="reviews-page">
            <div className="container">
                <h1>Отзывы о товаре</h1>
                
                {currentUser ? (
                    <form onSubmit={handleSubmitReview} className="review-form">
                        <h3>Оставить отзыв</h3>
                        <div className="form-group">
                            <label>Оценка:</label>
                            <select 
                                value={newReview.rating} 
                                onChange={(e) => setNewReview({...newReview, rating: parseInt(e.target.value)})}
                            >
                                <option value={5}>5 - Отлично</option>
                                <option value={4}>4 - Хорошо</option>
                                <option value={3}>3 - Удовлетворительно</option>
                                <option value={2}>2 - Плохо</option>
                                <option value={1}>1 - Ужасно</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Комментарий:</label>
                            <textarea 
                                value={newReview.comment}
                                onChange={(e) => setNewReview({...newReview, comment: e.target.value})}
                                required
                                rows="4"
                                placeholder="Напишите ваш отзыв..."
                            />
                        </div>
                        {error && <div className="error-message">{error}</div>}
                        <button type="submit" disabled={submitLoading} className="btn-primary">
                            {submitLoading ? 'Отправка...' : 'Отправить отзыв'}
                        </button>
                    </form>
                ) : (
                    <div className="auth-required">
                        <p>Для оставления отзыва необходимо <a href="/login">войти в систему</a></p>
                    </div>
                )}

                <div className="reviews-list">
                    <h3>Все отзывы ({reviews.length})</h3>
                    {reviews.length === 0 ? (
                        <p>Пока нет отзывов</p>
                    ) : (
                        reviews.map(review => (
                            <div key={review.id} className="review-card">
                                <div className="review-header">
                                    <strong>{review.user_name}</strong>
                                    <div className="review-rating">Оценка: {review.rating}/5</div>
                                </div>
                                <p className="review-comment">{review.comment}</p>
                                <div className="review-date">
                                    {new Date(review.created_at).toLocaleDateString('ru-RU')}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Reviews;