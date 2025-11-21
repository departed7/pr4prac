const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

app.use(cors());
app.use(express.json());

app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT p.*, c.name as category_name 
            FROM products p 
            LEFT JOIN categories c ON p.category_id = c.id 
            WHERE p.is_available = true
            ORDER BY p.name
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Products error:', error);
        res.status(500).json({ error: 'Ошибка загрузки товаров' });
    }
});

app.get('/api/categories', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM categories ORDER BY name');
        res.json(result.rows);
    } catch (error) {
        console.error('Categories error:', error);
        res.status(500).json({ error: 'Ошибка загрузки категорий' });
    }
});

app.post('/api/auth/signin', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Заполните email и пароль' });
        }

        const result = await pool.query(
            'SELECT * FROM users WHERE email = $1 AND password = $2',
            [email, password]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Неверный email или пароль' });
        }

        const user = result.rows[0];
        
        res.json({
            userInfo: {
                userId: user.id,
                name: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role
            },
            authToken: 'temp-token-' + user.id
        });

    } catch (error) {
        console.log('Signin error:', error);
        res.status(500).json({ message: 'Ошибка входа' });
    }
});

app.post('/api/auth/signup', async (req, res) => {
    try {
        const { full_name, email, password, phone } = req.body;

        if (!full_name || !email || !password) {
            return res.status(400).json({ message: 'Заполните обязательные поля' });
        }

        const userCheck = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (userCheck.rows.length > 0) {
            return res.status(400).json({ message: 'Пользователь с таким email уже существует' });
        }

        const result = await pool.query(
            'INSERT INTO users (full_name, email, password, phone, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, full_name, email, phone, role',
            [full_name, email, password, phone || '', 'user']
        );

        const user = result.rows[0];
        
        res.json({
            userInfo: {
                userId: user.id,
                name: user.full_name,
                email: user.email,
                phone: user.phone,
                role: user.role
            },
            authToken: 'temp-token-' + user.id
        });

    } catch (error) {
        console.log('Signup error:', error);
        res.status(500).json({ message: 'Ошибка регистрации' });
    }
});

app.get('/api/cart/:user_id', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT c.*, p.name, p.price, p.image_url, p.weight 
            FROM cart c 
            JOIN products p ON c.product_id = p.id 
            WHERE c.user_id = $1
        `, [req.params.user_id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка загрузки корзины' });
    }
});

app.post('/api/cart', async (req, res) => {
    try {
        const { user_id, product_id, quantity } = req.body;
        
        const existingItem = await pool.query(
            'SELECT * FROM cart WHERE user_id = $1 AND product_id = $2',
            [user_id, product_id]
        );

        if (existingItem.rows.length > 0) {
            const result = await pool.query(
                'UPDATE cart SET quantity = $1 WHERE user_id = $2 AND product_id = $3 RETURNING *',
                [quantity, user_id, product_id]
            );
            res.json(result.rows[0]);
        } else {
            const result = await pool.query(
                'INSERT INTO cart (user_id, product_id, quantity) VALUES ($1, $2, $3) RETURNING *',
                [user_id, product_id, quantity]
            );
            res.json(result.rows[0]);
        }
    } catch (error) {
        res.status(500).json({ error: 'Ошибка добавления в корзину' });
    }
});

app.delete('/api/cart/:user_id/:product_id', async (req, res) => {
    try {
        await pool.query(
            'DELETE FROM cart WHERE user_id = $1 AND product_id = $2',
            [req.params.user_id, req.params.product_id]
        );
        res.json({ message: 'Товар удален из корзины' });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка удаления из корзины' });
    }
});

app.delete('/api/cart/:user_id', async (req, res) => {
    try {
        await pool.query('DELETE FROM cart WHERE user_id = $1', [req.params.user_id]);
        res.json({ message: 'Корзина очищена' });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка очистки корзины' });
    }
});

app.get('/api/orders/user/:userId', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
            [req.params.userId]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при загрузке заказов' });
    }
});

app.get('/api/orders', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при загрузке заказов' });
    }
});

app.post('/api/orders', async (req, res) => {
    try {
        const { user_id, total_amount, delivery_address, delivery_date, items } = req.body;
        
        const orderResult = await pool.query(
            'INSERT INTO orders (user_id, total_amount, delivery_address, delivery_date) VALUES ($1, $2, $3, $4) RETURNING *',
            [user_id, total_amount, delivery_address, delivery_date]
        );
        
        const order = orderResult.rows[0];
        
        for (const item of items) {
            await pool.query(
                'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
                [order.id, item.id, item.quantity, item.price]
            );
        }
        
        await pool.query('DELETE FROM cart WHERE user_id = $1', [user_id]);
        
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при создании заказа' });
    }
});

app.get('/api/orders/:id/items', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT oi.*, p.name, p.image_url 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            WHERE oi.order_id = $1
        `, [req.params.id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при загрузке товаров заказа' });
    }
});

app.put('/api/orders/:id', async (req, res) => {
    try {
        const { status } = req.body;
        const result = await pool.query(
            'UPDATE orders SET status = $1 WHERE id = $2 RETURNING *',
            [status, req.params.id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при обновлении статуса заказа' });
    }
});

app.get('/api/reviews/product/:productId', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT r.*, u.full_name as user_name 
            FROM reviews r 
            JOIN users u ON r.user_id = u.id 
            WHERE r.product_id = $1 
            ORDER BY r.created_at DESC
        `, [req.params.productId]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при загрузке отзывов' });
    }
});

app.post('/api/reviews', async (req, res) => {
    try {
        const { user_id, product_id, rating, comment } = req.body;
        const result = await pool.query(
            'INSERT INTO reviews (user_id, product_id, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
            [user_id, product_id, rating, comment]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при добавлении отзыва' });
    }
});

app.put('/api/users/:id', async (req, res) => {
    try {
        const { full_name, email, phone, default_address } = req.body;
        const result = await pool.query(
            'UPDATE users SET full_name=$1, email=$2, phone=$3, default_address=$4 WHERE id=$5 RETURNING id, full_name, email, phone, default_address',
            [full_name, email, phone, default_address, req.params.id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при обновлении данных' });
    }
});

app.put('/api/users/:id/password', async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const userCheck = await pool.query(
            'SELECT id FROM users WHERE id = $1 AND password = $2',
            [req.params.id, currentPassword]
        );
        if (userCheck.rows.length === 0) {
            return res.status(401).json({ error: 'Текущий пароль неверен' });
        }
        await pool.query(
            'UPDATE users SET password = $1 WHERE id = $2',
            [newPassword, req.params.id]
        );
        res.json({ message: 'Пароль успешно обновлен' });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при смене пароля' });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, full_name, email, phone, role, created_at FROM users ORDER BY created_at DESC'
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при загрузке пользователей' });
    }
});

app.put('/api/users/:id/role', async (req, res) => {
    try {
        const { role } = req.body;
        const result = await pool.query(
            'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, full_name, email, role',
            [role, req.params.id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при обновлении роли' });
    }
});

app.delete('/api/products/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM products WHERE id = $1', [req.params.id]);
        res.json({ message: 'Товар удален' });
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при удалении товара' });
    }
});

app.get('/api/users/profile/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, full_name, email, phone, default_address FROM users WHERE id = $1',
            [req.params.id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при загрузке профиля' });
    }
});

app.post('/api/products', async (req, res) => {
    try {
        const { name, description, price, weight, category_id, image_url, is_available } = req.body;
        const result = await pool.query(
            'INSERT INTO products (name, description, price, weight, category_id, image_url, is_available) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
            [name, description, price, weight, category_id, image_url, is_available]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при добавлении товара' });
    }
});

app.put('/api/products/:id', async (req, res) => {
    try {
        const { name, description, price, weight, category_id, image_url, is_available } = req.body;
        const result = await pool.query(
            'UPDATE products SET name=$1, description=$2, price=$3, weight=$4, category_id=$5, image_url=$6, is_available=$7 WHERE id=$8 RETURNING *',
            [name, description, price, weight, category_id, image_url, is_available, req.params.id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: 'Ошибка при обновлении товара' });
    }
});

app.get('/api/test', (req, res) => {
    res.json({ message: 'Server is running' });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});