const express = require('express');
const router = express.Router();

// Импортируем подроутеры
const listRouter = require('./seller/list');
const statsRouter = require('./seller/stats');
const productsRouter = require('./seller/products');
const profileRouter = require('./seller/profile');

// Подключаем подроутеры
router.use('/list', listRouter);
router.use('/stats', statsRouter);
router.use('/products', productsRouter);
router.use('/', profileRouter);

module.exports = router;
