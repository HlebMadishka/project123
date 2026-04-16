const express = require('express');
const pool = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT projects.*
       FROM projects
       LEFT JOIN project_members ON projects.id = project_members.project_id
       WHERE projects.owner_id = $1 OR project_members.user_id = $1
       ORDER BY projects.created_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении проектов' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Название проекта обязательно' });
    }

    const result = await pool.query(
      'INSERT INTO projects (title, description, owner_id) VALUES ($1, $2, $3) RETURNING *',
      [title, description || '', req.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при создании проекта' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { title, description } = req.body;

    const result = await pool.query(
      'UPDATE projects SET title = $1, description = $2 WHERE id = $3 AND owner_id = $4 RETURNING *',
      [title, description || '', req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Проект не найден' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при обновлении проекта' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM projects WHERE id = $1 AND owner_id = $2 RETURNING *',
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Проект не найден' });
    }

    res.json({ message: 'Проект удалён' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при удалении проекта' });
  }
});

router.post('/:id/members', async (req, res) => {
  try {
    const { email } = req.body;
    const projectId = req.params.id;

    if (!email) {
      return res.status(400).json({ message: 'Введите email пользователя' });
    }

    const projectCheck = await pool.query(
      'SELECT * FROM projects WHERE id = $1 AND owner_id = $2',
      [projectId, req.user.id]
    );

    if (projectCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Только владелец проекта может добавлять участников' });
    }

    const userResult = await pool.query(
      'SELECT id, email FROM users WHERE email = $1',
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    const userId = userResult.rows[0].id;

    const alreadyExists = await pool.query(
      'SELECT id FROM project_members WHERE project_id = $1 AND user_id = $2',
      [projectId, userId]
    );

    if (alreadyExists.rows.length > 0) {
      return res.status(400).json({ message: 'Пользователь уже добавлен в проект' });
    }

    const result = await pool.query(
      'INSERT INTO project_members (project_id, user_id) VALUES ($1, $2) RETURNING *',
      [projectId, userId]
    );

    res.status(201).json({
      message: 'Участник добавлен',
      member: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при добавлении участника' });
  }
});

module.exports = router;