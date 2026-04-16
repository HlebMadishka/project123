const express = require('express');
const pool = require('../db');
const authMiddleware = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');

const router = express.Router();

router.use(authMiddleware);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

router.get('/project/:projectId', async (req, res) => {
  try {
    const accessCheck = await pool.query(
      `SELECT projects.id
       FROM projects
       LEFT JOIN project_members ON projects.id = project_members.project_id
       WHERE projects.id = $1
         AND (projects.owner_id = $2 OR project_members.user_id = $2)`,
      [req.params.projectId, req.user.id]
    );

    if (accessCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Нет доступа к проекту' });
    }

    const result = await pool.query(
      `SELECT * FROM tasks
       WHERE project_id = $1
       ORDER BY created_at DESC`,
      [req.params.projectId]
    );

    const tasks = result.rows;

    for (const task of tasks) {
      const submissionsResult = await pool.query(
        `SELECT ts.*, u.name AS user_name
         FROM task_submissions ts
         JOIN users u ON ts.user_id = u.id
         WHERE ts.task_id = $1
         ORDER BY ts.created_at DESC`,
        [task.id]
      );

      const submissions = submissionsResult.rows;

      for (const submission of submissions) {
        const filesResult = await pool.query(
          `SELECT * FROM task_submission_files
           WHERE submission_id = $1
           ORDER BY created_at ASC`,
          [submission.id]
        );

        submission.files = filesResult.rows;
      }

      task.submissions = submissions;
    }

    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при получении задач' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, status, priority, deadline, project_id } = req.body;

    if (!title || !project_id) {
      return res.status(400).json({ message: 'Название задачи и project_id обязательны' });
    }

    const accessCheck = await pool.query(
      `SELECT projects.id
       FROM projects
       LEFT JOIN project_members ON projects.id = project_members.project_id
       WHERE projects.id = $1
         AND (projects.owner_id = $2 OR project_members.user_id = $2)`,
      [project_id, req.user.id]
    );

    if (accessCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Нет доступа к проекту' });
    }

    const result = await pool.query(
      `INSERT INTO tasks (title, description, status, priority, deadline, project_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [
        title,
        description || '',
        status || 'todo',
        priority || 'medium',
        deadline || null,
        project_id
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при создании задачи' });
  }
});

router.post('/:id/submissions', upload.array('files', 10), async (req, res) => {
  try {
    const taskId = req.params.id;
    const { comment } = req.body;

    const accessCheck = await pool.query(
      `SELECT tasks.id
       FROM tasks
       JOIN projects ON tasks.project_id = projects.id
       LEFT JOIN project_members ON projects.id = project_members.project_id
       WHERE tasks.id = $1
         AND (projects.owner_id = $2 OR project_members.user_id = $2)`,
      [taskId, req.user.id]
    );

    if (accessCheck.rows.length === 0) {
      return res.status(403).json({ message: 'Нет доступа к задаче' });
    }

    if ((!comment || !comment.trim()) && (!req.files || req.files.length === 0)) {
      return res.status(400).json({ message: 'Добавьте комментарий или хотя бы один файл' });
    }

    const submissionResult = await pool.query(
      `INSERT INTO task_submissions (task_id, user_id, comment)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [taskId, req.user.id, comment || '']
    );

    const submission = submissionResult.rows[0];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        await pool.query(
          `INSERT INTO task_submission_files (submission_id, file_path, original_name)
           VALUES ($1, $2, $3)`,
          [submission.id, `/uploads/${file.filename}`, file.originalname]
        );
      }
    }

    res.status(201).json({ message: 'Ответ по задаче отправлен' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при отправке ответа' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const taskCheck = await pool.query(
      `SELECT tasks.*, projects.owner_id
       FROM tasks
       JOIN projects ON tasks.project_id = projects.id
       WHERE tasks.id = $1`,
      [req.params.id]
    );

    if (taskCheck.rows.length === 0) {
      return res.status(404).json({ message: 'Задача не найдена' });
    }

    if (taskCheck.rows[0].owner_id !== req.user.id) {
      return res.status(403).json({ message: 'Удалять задачи может только владелец проекта' });
    }

    await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);

    res.json({ message: 'Задача удалена' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Ошибка при удалении задачи' });
  }
});

module.exports = router;