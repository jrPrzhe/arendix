const express = require('express');
const router = express.Router();

// Заглушка для маршрутов пользователей
router.get('/', (req, res) => {
  res.json({ message: 'API пользователей - в разработке' });
});

module.exports = router; 