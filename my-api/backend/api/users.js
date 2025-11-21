const express = require('express');

module.exports = (pool) => {
    const router = express.Router();

    router.put('/:id', async (req, res) => {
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

    router.put('/:id/password', async (req, res) => {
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

    return router;
};