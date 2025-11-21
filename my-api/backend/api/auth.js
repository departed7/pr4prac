const express = require('express');
const jwt = require('jsonwebtoken');

module.exports = (pool) => {
    const router = express.Router();

    const generateToken = (user) => {
        return jwt.sign(
            { 
                id: user.id, 
                email: user.email, 
                role: user.role 
            },
            'marmelad-shop-secret-key-2024',
            { expiresIn: '24h' }
        );
    };

    router.post('/signin', async (req, res) => {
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
            const token = generateToken(user);

            res.json({
                userInfo: {
                    userId: user.id,
                    name: user.full_name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                },
                authToken: token
            });

        } catch (error) {
            console.log('Signin error:', error);
            res.status(500).json({ message: 'Ошибка входа' });
        }
    });

    router.post('/signup', async (req, res) => {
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
                'INSERT INTO users (full_name, email, password, phone) VALUES ($1, $2, $3, $4) RETURNING id, full_name, email, phone, role',
                [full_name, email, password, phone]
            );

            const user = result.rows[0];
            const token = generateToken(user);

            res.json({
                userInfo: {
                    userId: user.id,
                    name: user.full_name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                },
                authToken: token
            });

        } catch (error) {
            console.log('Signup error:', error);
            res.status(500).json({ message: 'Ошибка регистрации' });
        }
    });

    return router;
};