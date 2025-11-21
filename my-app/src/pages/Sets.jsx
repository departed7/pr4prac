import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import './Pages.css';

const Sets = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        const mockSets = [
            {
                id: 101,
                name: "Праздничный набор",
                description: "Набор из лучших сортов мармелада для праздника",
                price: 890,
                weight: 500,
                category_name: "Набор",
                image_url: "https://via.placeholder.com/300x200/27ae60/white?text=Праздничный+набор"
            },
            {
                id: 102,
                name: "Детский сюрприз",
                description: "Веселый набор мармелада для детей",
                price: 650,
                weight: 400,
                category_name: "Набор", 
                image_url: "https://via.placeholder.com/300x200/2ecc71/white?text=Детский+сюрприз"
            }
        ];
        
        setProducts(mockSets);
        setLoading(false);
    }, []);

    const handleAddToCart = (product) => {
        addToCart(product);
    };

    if (loading) {
        return <div className="loading">Загрузка наборов...</div>;
    }

    return (
        <div className="catalog-page">
            <div className="container">
                <h1>Наборы мармелада</h1>
                
                <div className="products-grid">
                    {products.map(product => (
                        <ProductCard 
                            key={product.id} 
                            product={product} 
                            onAddToCart={handleAddToCart}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Sets;