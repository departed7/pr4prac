import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState([]);
    const { currentUser } = useAuth();

    useEffect(() => {
        if (currentUser) {
            fetchCartFromServer();
        } else {
            const localCart = localStorage.getItem('marmeladCart');
            if (localCart) {
                setCartItems(JSON.parse(localCart));
            }
        }
    }, [currentUser]);

    const fetchCartFromServer = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/cart/${currentUser.userId}`);
            if (response.ok) {
                const serverCart = await response.json();
                const formattedCart = serverCart.map(item => ({
                    id: item.product_id,
                    name: item.name,
                    price: parseFloat(item.price),
                    image_url: item.image_url,
                    weight: item.weight,
                    quantity: item.quantity
                }));
                setCartItems(formattedCart);
            }
        } catch (error) {
            console.log('Ошибка загрузки корзины с сервера');
        }
    };

    const syncCartItem = async (productId, quantity) => {
        if (!currentUser) return;

        try {
            await fetch('http://localhost:5000/api/cart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    user_id: currentUser.userId,
                    product_id: productId,
                    quantity: quantity
                }),
            });
        } catch (error) {
            console.log('Ошибка синхронизации товара с сервером');
        }
    };

    const addToCart = async (product) => {
        setCartItems(prevItems => {
            const existingItem = prevItems.find(item => item.id === product.id);
            let newItems;
            
            if (existingItem) {
                newItems = prevItems.map(item =>
                    item.id === product.id 
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            } else {
                newItems = [...prevItems, { ...product, quantity: 1 }];
            }
            
            if (currentUser) {
                const itemToSync = newItems.find(item => item.id === product.id);
                syncCartItem(product.id, itemToSync.quantity);
            } else {
                localStorage.setItem('marmeladCart', JSON.stringify(newItems));
            }
            return newItems;
        });
    };

    const removeFromCart = async (productId) => {
        setCartItems(prevItems => {
            const newItems = prevItems.filter(item => item.id !== productId);
            
            if (currentUser) {
                fetch(`http://localhost:5000/api/cart/${currentUser.userId}/${productId}`, {
                    method: 'DELETE'
                });
            } else {
                localStorage.setItem('marmeladCart', JSON.stringify(newItems));
            }
            return newItems;
        });
    };

    const updateQuantity = async (productId, quantity) => {
        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        setCartItems(prevItems => {
            const newItems = prevItems.map(item =>
                item.id === productId ? { ...item, quantity } : item
            );
            
            if (currentUser) {
                syncCartItem(productId, quantity);
            } else {
                localStorage.setItem('marmeladCart', JSON.stringify(newItems));
            }
            return newItems;
        });
    };

    const clearCart = async () => {
        setCartItems([]);
        
        if (currentUser) {
            try {
                await fetch(`http://localhost:5000/api/cart/${currentUser.userId}`, {
                    method: 'DELETE'
                });
            } catch (error) {
                console.log('Ошибка очистки корзины на сервере');
            }
        } else {
            localStorage.removeItem('marmeladCart');
        }
    };

    const getTotalPrice = () => {
        return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const getTotalItems = () => {
        return cartItems.reduce((total, item) => total + item.quantity, 0);
    };

    const value = {
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};