const express = require('express');

module.exports = (pool) => {
    const router = express.Router();

    router.get('/', async (req, res) => {
        try {
            const result = await pool.query('SELECT * FROM categories ORDER BY name');
            res.json(result.rows);
        } catch (error) {
            res.status(500).json({ error: 'Ошибка при загрузке категорий' });
        }
    });

    return router;
};