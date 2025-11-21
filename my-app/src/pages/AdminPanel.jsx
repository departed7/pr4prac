import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Pages.css';

const AdminPanel = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [categories, setCategories] = useState([]);
    const [activeTab, setActiveTab] = useState('orders');
    const [editingProduct, setEditingProduct] = useState(null);
    const [showProductForm, setShowProductForm] = useState(false);
    const [productForm, setProductForm] = useState({
        name: '',
        description: '',
        price: '',
        weight: '',
        category_id: '',
        image_url: '',
        is_available: true
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!currentUser || currentUser.role !== 'admin') {
            navigate('/catalog');
            return;
        }
        fetchProducts();
        fetchUsers();
        fetchOrders();
        fetchCategories();
    }, [currentUser, navigate]);

    const fetchProducts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/products');
            if (response.ok) {
                const data = await response.json();
                setProducts(data);
            }
        } catch (error) {
            console.log('Ошибка загрузки товаров');
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/users');
            if (response.ok) {
                const data = await response.json();
                setUsers(data);
            }
        } catch (error) {
            console.log('Ошибка загрузки пользователей');
        }
    };

    const fetchOrders = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/orders');
            if (response.ok) {
                const data = await response.json();
                setOrders(data);
            }
        } catch (error) {
            console.log('Ошибка загрузки заказов');
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/categories');
            if (response.ok) {
                const data = await response.json();
                setCategories(data);
            }
        } catch (error) {
            console.log('Ошибка загрузки категорий');
        }
    };

    const handleDeleteProduct = async (productId) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот товар?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:5000/api/products/${productId}`, {
                method: 'DELETE',
            });
            if (response.ok) {
                fetchProducts();
                alert('Товар успешно удален');
            } else {
                alert('Ошибка при удалении товара');
            }
        } catch (error) {
            console.log('Ошибка удаления товара');
            alert('Ошибка при удалении товара');
        }
    };

    const handleEditProduct = (product) => {
        setEditingProduct(product);
        setProductForm({
            name: product.name,
            description: product.description,
            price: product.price,
            weight: product.weight,
            category_id: product.category_id,
            image_url: product.image_url,
            is_available: product.is_available
        });
        setShowProductForm(true);
    };

    const handleAddProduct = () => {
        setEditingProduct(null);
        setProductForm({
            name: '',
            description: '',
            price: '',
            weight: '',
            category_id: '',
            image_url: '',
            is_available: true
        });
        setShowProductForm(true);
    };

    const handleProductFormSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let response;
            if (editingProduct) {
                response = await fetch(`http://localhost:5000/api/products/${editingProduct.id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(productForm),
                });
            } else {
                response = await fetch('http://localhost:5000/api/products', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(productForm),
                });
            }

            if (response.ok) {
                fetchProducts();
                setShowProductForm(false);
                setEditingProduct(null);
                alert(editingProduct ? 'Товар успешно обновлен' : 'Товар успешно добавлен');
            } else {
                alert('Ошибка при сохранении товара');
            }
        } catch (error) {
            console.log('Ошибка сохранения товара');
            alert('Ошибка при сохранении товара');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateUserRole = async (userId, newRole) => {
        try {
            const response = await fetch(`http://localhost:5000/api/users/${userId}/role`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ role: newRole }),
            });
            if (response.ok) {
                fetchUsers();
                alert('Роль пользователя успешно обновлена');
            }
        } catch (error) {
            console.log('Ошибка обновления роли пользователя');
        }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            const response = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: newStatus }),
            });
            
            if (response.ok) {
                fetchOrders();
                alert('Статус заказа обновлен');
            }
        } catch (error) {
            console.log('Ошибка обновления статуса заказа');
        }
    };

    if (!currentUser || currentUser.role !== 'admin') {
        return <div className="access-denied">Доступ запрещен</div>;
    }

    return (
        <div className="admin-page">
            <div className="container">
                <h1>Панель администратора</h1>
                
                <div className="admin-tabs">
                    <button 
                        className={activeTab === 'orders' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('orders')}
                    >
                        Заказы
                    </button>
                    <button 
                        className={activeTab === 'products' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('products')}
                    >
                        Товары
                    </button>
                    <button 
                        className={activeTab === 'users' ? 'tab-active' : ''}
                        onClick={() => setActiveTab('users')}
                    >
                        Пользователи
                    </button>
                </div>

                {activeTab === 'orders' && (
                    <div className="admin-section">
                        <h2>Управление заказами</h2>
                        <div className="orders-admin-list">
                            {orders.map(order => (
                                <div key={order.id} className="admin-order-card">
                                    <div className="order-header-admin">
                                        <div className="order-info">
                                            <strong>Заказ #{order.id}</strong>
                                            <span className="order-customer">
                                                Клиент ID: {order.user_id}
                                            </span>
                                        </div>
                                        <div className="order-status-admin">
                                            <select 
                                                value={order.status}
                                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                                className="status-select"
                                            >
                                                <option value="pending">Ожидает</option>
                                                <option value="processing">В обработке</option>
                                                <option value="shipped">Отправлен</option>
                                                <option value="delivered">Доставлен</option>
                                                <option value="completed">Завершен</option>
                                                <option value="cancelled">Отменен</option>
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="order-details-admin">
                                        <div className="order-meta">
                                            <p><strong>Дата создания:</strong> {new Date(order.created_at).toLocaleDateString()}</p>
                                            <p><strong>Дата доставки:</strong> {order.delivery_date}</p>
                                            <p><strong>Адрес:</strong> {order.delivery_address}</p>
                                            <p><strong>Сумма:</strong> {order.total_amount} ₽</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'products' && (
                    <div className="admin-section">
                        <h2>Управление товарами</h2>
                        <button className="btn-primary" onClick={handleAddProduct}>
                            Добавить товар
                        </button>
                        
                        {showProductForm && (
                            <div className="modal-overlay">
                                <div className="modal">
                                    <h2>{editingProduct ? 'Редактировать товар' : 'Добавить товар'}</h2>
                                    <form onSubmit={handleProductFormSubmit}>
                                        <div className="form-group">
                                            <label>Название:</label>
                                            <input
                                                type="text"
                                                value={productForm.name}
                                                onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Описание:</label>
                                            <textarea
                                                value={productForm.description}
                                                onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                                                required
                                                rows="3"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Цена:</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={productForm.price}
                                                onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Вес (г):</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                value={productForm.weight}
                                                onChange={(e) => setProductForm({...productForm, weight: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Категория:</label>
                                            <select
                                                value={productForm.category_id}
                                                onChange={(e) => setProductForm({...productForm, category_id: e.target.value})}
                                                required
                                            >
                                                <option value="">Выберите категорию</option>
                                                {categories.map(category => (
                                                    <option key={category.id} value={category.id}>
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>URL изображения:</label>
                                            <input
                                                type="url"
                                                value={productForm.image_url}
                                                onChange={(e) => setProductForm({...productForm, image_url: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>
                                                <input
                                                    type="checkbox"
                                                    checked={productForm.is_available}
                                                    onChange={(e) => setProductForm({...productForm, is_available: e.target.checked})}
                                                />
                                                Доступен для покупки
                                            </label>
                                        </div>
                                        <div className="modal-actions">
                                            <button type="button" onClick={() => setShowProductForm(false)} className="btn-secondary">
                                                Отмена
                                            </button>
                                            <button type="submit" disabled={loading} className="btn-primary">
                                                {loading ? 'Сохранение...' : (editingProduct ? 'Обновить' : 'Добавить')}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        <div className="products-list">
                            {products.map(product => (
                                <div key={product.id} className="admin-product-card">
                                    <img src={product.image_url} alt={product.name} />
                                    <div className="product-details">
                                        <h3>{product.name}</h3>
                                        <p>{product.price} ₽</p>
                                        <p className="product-category">Категория: {product.category_name}</p>
                                        <p className="product-status">
                                            Статус: {product.is_available ? 'Доступен' : 'Не доступен'}
                                        </p>
                                    </div>
                                    <div className="product-actions">
                                        <button 
                                            className="btn-edit"
                                            onClick={() => handleEditProduct(product)}
                                        >
                                            Редактировать
                                        </button>
                                        <button 
                                            className="btn-delete"
                                            onClick={() => handleDeleteProduct(product.id)}
                                        >
                                            Удалить
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="admin-section">
                        <h2>Управление пользователями</h2>
                        <div className="users-list">
                            {users.map(user => (
                                <div key={user.id} className="admin-user-card">
                                    <div className="user-info">
                                        <h3>{user.full_name}</h3>
                                        <p>Email: {user.email}</p>
                                        <p>Телефон: {user.phone || 'Не указан'}</p>
                                        <p>Роль: 
                                            <select 
                                                value={user.role}
                                                onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                                                className="role-select"
                                            >
                                                <option value="user">Пользователь</option>
                                                <option value="admin">Администратор</option>
                                            </select>
                                        </p>
                                    </div>
                                    <div className="user-stats">
                                        <p>Зарегистрирован: {new Date(user.created_at).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminPanel;