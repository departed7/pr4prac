const express = require('express');

module.exports = (pool) => {
    const router = express.Router();

    router.get('/:user_id', async (req, res) => {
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

    router.post('/', async (req, res) => {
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

    router.delete('/:user_id/:product_id', async (req, res) => {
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

    router.delete('/:user_id', async (req, res) => {
        try {
            await pool.query('DELETE FROM cart WHERE user_id = $1', [req.params.user_id]);
            res.json({ message: 'Корзина очищена' });
        } catch (error) {
            res.status(500).json({ error: 'Ошибка очистки корзины' });
        }
    });

    return router;
};