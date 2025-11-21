import React, { useState, useEffect } from 'react';
import ProductCard from '../components/ProductCard';
import './Pages.css';

const OtherProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/products');
            if (response.ok) {
                const data = await response.json();
                const otherBrands = data.filter(product => 
                    product.id >= 6
                );
                setProducts(otherBrands);
            } else {
                setError('Ошибка загрузки товаров');
            }
        } catch (err) {
            setError('Ошибка соединения с сервером');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading">Загрузка товаров...</div>;
    if (error) return <div className="error">{error}</div>;

    return (
        <div className="catalog-page">
            <div className="container">
                <h1>Наборы от других производителей</h1>
                <p className="page-description">
                    Откройте для себя мармелад от ведущих мировых и российских производителей
                </p>
                
                <div className="products-grid">
                    {products.map(product => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default OtherProducts;