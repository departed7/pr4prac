const express = require('express');

module.exports = (pool) => {
    const router = express.Router();

    router.get('/user/:userId', async (req, res) => {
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

    router.post('/', async (req, res) => {
        try {
            const { user_id, total_amount, delivery_address, delivery_date } = req.body;
            const result = await pool.query(
                'INSERT INTO orders (user_id, total_amount, delivery_address, delivery_date) VALUES ($1, $2, $3, $4) RETURNING *',
                [user_id, total_amount, delivery_address, delivery_date]
            );
            res.json(result.rows[0]);
        } catch (error) {
            res.status(500).json({ error: 'Ошибка при создании заказа' });
        }
    });

    router.get('/:id/items', async (req, res) => {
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

    return router;
};