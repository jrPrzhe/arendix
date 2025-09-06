const express = require('express');
const router = express.Router();
const newsController = require('../controllers/newsController');
const { authenticateToken, requireRole } = require('../middleware/auth');
const { uploadSingle, handleUploadError } = require('../middleware/upload');

// Публичные маршруты
router.get('/', newsController.getAllNews);
router.get('/:slug', newsController.getNewsBySlug);

// Защищенные маршруты (требуют аутентификации)
router.post('/:id/like', authenticateToken, newsController.toggleLike);

// Админские маршруты (требуют роль admin)
router.get('/admin/:id', authenticateToken, requireRole(['admin']), newsController.getNewsById);
router.post('/', authenticateToken, requireRole(['admin']), newsController.createNews);
router.put('/:id', authenticateToken, requireRole(['admin']), newsController.updateNews);
router.delete('/:id', authenticateToken, requireRole(['admin']), newsController.deleteNews);
router.get('/admin/stats', authenticateToken, requireRole(['admin']), newsController.getNewsStats);

// Загрузка изображений для новостей
router.post('/upload-image', authenticateToken, requireRole(['admin']), uploadSingle, newsController.uploadImage, handleUploadError);

module.exports = router;
