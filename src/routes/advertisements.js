const express = require('express');
const multer = require('multer');
const router = express.Router();
const advertisementController = require('../controllers/advertisementController');
const adminAuth = require('../middleware/adminAuth');

// Настройка multer для загрузки изображений
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Разрешены только изображения'), false);
    }
  }
});

// Публичные маршруты
router.get('/', advertisementController.getAdvertisements);

// Защищенные маршруты (только для админов)
router.get('/admin/all', adminAuth, advertisementController.getAllAdvertisements);
router.post('/', adminAuth, upload.single('image'), advertisementController.createAdvertisement);
router.put('/:id', adminAuth, upload.single('image'), advertisementController.updateAdvertisement);
router.delete('/:id', adminAuth, advertisementController.deleteAdvertisement);
router.patch('/:id/status', adminAuth, advertisementController.toggleAdvertisementStatus);
router.patch('/order', adminAuth, advertisementController.updateAdvertisementOrder);

module.exports = router;
