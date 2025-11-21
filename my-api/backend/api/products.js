import express from 'express';

export default (pool) => {
    const router = express.Router();

    router.get('/', async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT p.*, c.name as category_name 
                FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                WHERE p.is_available = true
            `);
            res.json(result.rows);
        } catch (error) {
            console.error('Products load error:', error);
            res.status(500).json({ error: 'Ошибка при загрузке товаров' });
        }
    });

    return router;
};