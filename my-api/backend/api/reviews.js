const express = require('express');

module.exports = (pool) => {
    const router = express.Router();

    router.get('/product/:productId', async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT r.*, u.full_name 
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

    router.post('/', async (req, res) => {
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

    return router;
};