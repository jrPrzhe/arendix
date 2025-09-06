const express = require('express');
const multer = require('multer');
const router = express.Router();
const advertisementController = require('../controllers/advertisementController');
const adminAuth = require('../middleware/adminAuth');
const { authenticateToken } = require('../middleware/auth');

// Настройка multer для загрузки изображений
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    console.log('🔍 Multer fileFilter:', {
      fieldname: file.fieldname,
      originalname: file.originalname,
      mimetype: file.mimetype,
      size: file.size
    });
    
    if (file.mimetype.startsWith('image/')) {
      console.log('✅ Файл прошел валидацию');
      cb(null, true);
    } else {
      console.log('❌ Файл не прошел валидацию - не изображение');
      cb(new Error('Разрешены только изображения'), false);
    }
  }
});

// Middleware для логирования загруженных файлов
const logUploadedFile = (req, res, next) => {
  console.log('📁 Middleware logUploadedFile:');
  console.log('   req.file:', req.file ? {
    fieldname: req.file.fieldname,
    originalname: req.file.originalname,
    mimetype: req.file.mimetype,
    size: req.file.size
  } : 'Нет файла');
  console.log('   req.body:', req.body);
  next();
};

// Публичные маршруты
router.get('/', advertisementController.getAdvertisements);

// Защищенные маршруты (только для админов)
router.get('/admin/all', authenticateToken, adminAuth.isAdmin, advertisementController.getAllAdvertisements);
router.post('/', authenticateToken, adminAuth.isAdmin, upload.single('image'), logUploadedFile, advertisementController.createAdvertisement);
router.put('/:id', authenticateToken, adminAuth.isAdmin, upload.single('image'), logUploadedFile, advertisementController.updateAdvertisement);
router.delete('/:id', authenticateToken, adminAuth.isAdmin, advertisementController.deleteAdvertisement);
router.patch('/:id/status', authenticateToken, adminAuth.isAdmin, advertisementController.toggleAdvertisementStatus);
router.patch('/order', authenticateToken, adminAuth.isAdmin, advertisementController.updateAdvertisementOrder);

module.exports = router;
