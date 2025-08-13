const { query } = require('../config/database');

// Создание отзыва
const createReview = async (req, res) => {
  try {
    console.log('🔍 Создание отзыва...');
    const { bookingId } = req.params;
    const { rating, punctuality_rating, quality_rating, comment } = req.body;
    const reviewerId = req.user.id;
    const userRole = req.user.role;

    console.log('📋 Данные отзыва:', {
      bookingId,
      rating,
      punctuality_rating,
      quality_rating,
      comment,
      reviewerId,
      userRole
    });

    // Проверяем, что бронирование существует и завершено
    const bookingCheck = await query(`
      SELECT b.*, p.seller_id, b.client_id
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.id = $1 AND b.status = 'completed'
    `, [bookingId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено или не завершено'
      });
    }

    const booking = bookingCheck.rows[0];
    
    // Определяем, о ком отзыв
    let reviewedId;
    if (userRole === 'seller' && booking.seller_id === reviewerId) {
      reviewedId = booking.client_id; // Продавец оставляет отзыв о клиенте
    } else if (userRole === 'client' && booking.client_id === reviewerId) {
      reviewedId = booking.seller_id; // Клиент оставляет отзыв о продавце
    } else {
      return res.status(403).json({
        success: false,
        error: 'Недостаточно прав для оставления отзыва'
      });
    }

    // Проверяем, не оставлял ли уже отзыв
    const existingReview = await query(`
      SELECT id FROM reviews_new 
      WHERE booking_id = $1 AND reviewer_id = $2 AND reviewed_id = $3
    `, [bookingId, reviewerId, reviewedId]);

    if (existingReview.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Отзыв уже оставлен для этого бронирования'
      });
    }

    // Создаем отзыв
    const reviewResult = await query(`
      INSERT INTO reviews_new (
        booking_id, reviewer_id, reviewed_id, 
        rating, punctuality_rating, quality_rating, comment
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [bookingId, reviewerId, reviewedId, rating, punctuality_rating, quality_rating, comment]);

    // Обновляем статус в required_reviews
    if (userRole === 'seller') {
      await query(`
        UPDATE required_reviews 
        SET seller_review_submitted = TRUE, updated_at = NOW()
        WHERE booking_id = $1
      `, [bookingId]);
    } else {
      await query(`
        UPDATE required_reviews 
        SET client_review_submitted = TRUE, updated_at = NOW()
        WHERE booking_id = $1
      `, [bookingId]);
    }

    console.log('✅ Отзыв успешно создан');
    res.status(201).json({
      success: true,
      message: 'Отзыв успешно создан',
      review: reviewResult.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка создания отзыва:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка создания отзыва',
      details: error.message
    });
  }
};

// Получение списка отзывов пользователя
const getUserReviews = async (req, res) => {
  try {
    console.log('🔍 Получение отзывов пользователя...');
    const userId = req.user.id;
    const { type = 'received' } = req.query; // received - полученные, given - оставленные

    let reviewsQuery;
    if (type === 'given') {
      // Отзывы, оставленные пользователем
      reviewsQuery = `
        SELECT r.*, b.status as booking_status, p.title as product_title,
               reviewed.first_name as reviewed_first_name, reviewed.last_name as reviewed_last_name,
               reviewed.email as reviewed_email, reviewed.role as reviewed_role
        FROM reviews_new r
        JOIN bookings b ON r.booking_id = b.id
        JOIN products p ON b.product_id = p.id
        JOIN users reviewed ON r.reviewed_id = reviewed.id
        WHERE r.reviewer_id = $1
        ORDER BY r.created_at DESC
      `;
    } else {
      // Отзывы, полученные пользователем
      reviewsQuery = `
        SELECT r.*, b.status as booking_status, p.title as product_title,
               reviewer.first_name as reviewer_first_name, reviewer.last_name as reviewer_last_name,
               reviewer.email as reviewer_email, reviewer.role as reviewer_role
        FROM reviews_new r
        JOIN bookings b ON r.booking_id = b.id
        JOIN products p ON b.product_id = p.id
        JOIN users reviewer ON r.reviewer_id = reviewer.id
        WHERE r.reviewed_id = $1
        ORDER BY r.created_at DESC
      `;
    }

    const reviewsResult = await query(reviewsQuery, [userId]);

    console.log(`✅ Получено отзывов: ${reviewsResult.rows.length}`);
    res.json({
      success: true,
      reviews: reviewsResult.rows,
      type: type
    });

  } catch (error) {
    console.error('❌ Ошибка получения отзывов:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения отзывов',
      details: error.message
    });
  }
};

// Получение списка необходимых отзывов
const getRequiredReviews = async (req, res) => {
  try {
    console.log('🔍 Получение необходимых отзывов...');
    const userId = req.user.id;
    const userRole = req.user.role;

    let requiredReviewsQuery;
    if (userRole === 'seller') {
      // Для продавца - бронирования, где он должен оставить отзыв о клиенте
      requiredReviewsQuery = `
        SELECT rr.*, b.completed_at, p.title as product_title,
               client.first_name as client_first_name, client.last_name as client_last_name,
               client.email as client_email
        FROM required_reviews rr
        JOIN bookings b ON rr.booking_id = b.id
        JOIN products p ON b.product_id = p.id
        JOIN users client ON b.client_id = client.id
        WHERE b.seller_id = $1 
          AND rr.seller_review_required = TRUE 
          AND rr.seller_review_submitted = FALSE
          AND b.status = 'completed'
        ORDER BY b.completed_at DESC
      `;
    } else {
      // Для клиента - бронирования, где он должен оставить отзыв о продавце
      requiredReviewsQuery = `
        SELECT rr.*, b.completed_at, p.title as product_title,
               seller.first_name as seller_first_name, seller.last_name as seller_last_name,
               seller.email as seller_email
        FROM required_reviews rr
        JOIN bookings b ON rr.booking_id = b.id
        JOIN products p ON b.product_id = p.id
        JOIN users seller ON b.seller_id = seller.id
        WHERE b.client_id = $1 
          AND rr.client_review_required = TRUE 
          AND rr.client_review_submitted = FALSE
          AND b.status = 'completed'
        ORDER BY b.completed_at DESC
      `;
    }

    const requiredReviewsResult = await query(requiredReviewsQuery, [userId]);

    console.log(`✅ Получено необходимых отзывов: ${requiredReviewsResult.rows.length}`);
    res.json({
      success: true,
      requiredReviews: requiredReviewsResult.rows,
      userRole: userRole
    });

  } catch (error) {
    console.error('❌ Ошибка получения необходимых отзывов:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения необходимых отзывов',
      details: error.message
    });
  }
};

// Получение статистики отзывов пользователя
const getUserReviewStats = async (req, res) => {
  try {
    console.log('🔍 Получение статистики отзывов пользователя...');
    const userId = req.user.id;

    // Получаем общую статистику
    const statsResult = await query(`
      SELECT 
        COUNT(*) as total_reviews,
        ROUND(AVG(rating)::numeric, 2) as average_rating,
        COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star_count,
        COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star_count,
        COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star_count,
        COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star_count,
        COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star_count,
        ROUND(AVG(punctuality_rating)::numeric, 2) as average_punctuality,
        ROUND(AVG(quality_rating)::numeric, 2) as average_quality
      FROM reviews_new
      WHERE reviewed_id = $1
    `, [userId]);

    // Получаем отзывы по месяцам за последний год
    const monthlyStatsResult = await query(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as reviews_count,
        ROUND(AVG(rating)::numeric, 2) as average_rating
      FROM reviews_new
      WHERE reviewed_id = $1 
        AND created_at >= NOW() - INTERVAL '12 months'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
    `, [userId]);

    const stats = statsResult.rows[0];
    const monthlyStats = monthlyStatsResult.rows;

    console.log('✅ Статистика отзывов получена');
    res.json({
      success: true,
      stats: {
        total_reviews: parseInt(stats.total_reviews),
        average_rating: parseFloat(stats.average_rating) || 0,
        rating_distribution: {
          five_star: parseInt(stats.five_star_count),
          four_star: parseInt(stats.four_star_count),
          three_star: parseInt(stats.three_star_count),
          two_star: parseInt(stats.two_star_count),
          one_star: parseInt(stats.one_star_count)
        },
        average_punctuality: parseFloat(stats.average_punctuality) || 0,
        average_quality: parseFloat(stats.average_quality) || 0
      },
      monthlyStats: monthlyStats
    });

  } catch (error) {
    console.error('❌ Ошибка получения статистики отзывов:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения статистики отзывов',
      details: error.message
    });
  }
};

// Получение отзывов о конкретном пользователе (публично)
const getUserPublicReviews = async (req, res) => {
  try {
    console.log('🔍 Получение публичных отзывов о пользователе...');
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Получаем отзывы о пользователе
    const reviewsResult = await query(`
      SELECT r.id, r.rating, r.punctuality_rating, r.quality_rating, r.comment, r.created_at,
             p.title as product_title,
             reviewer.first_name as reviewer_first_name, reviewer.last_name as reviewer_last_name,
             reviewer.role as reviewer_role
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      JOIN products p ON b.product_id = p.id
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      WHERE r.reviewed_id = $1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `, [userId, limit, offset]);

    // Получаем общее количество отзывов
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM reviews_new
      WHERE reviewed_id = $1
    `, [userId]);

    const total = parseInt(countResult.rows[0].total);
    const pages = Math.ceil(total / limit);

    console.log(`✅ Получено отзывов: ${reviewsResult.rows.length}`);
    res.json({
      success: true,
      reviews: reviewsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages
      }
    });

  } catch (error) {
    console.error('❌ Ошибка получения публичных отзывов:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения публичных отзывов',
      details: error.message
    });
  }
};

// Получение отзывов о конкретном товаре (публично)
const getProductReviews = async (req, res) => {
  try {
    console.log('🔍 Получение отзывов о товаре...');
    const { productId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Получаем отзывы о товаре
    const reviewsResult = await query(`
      SELECT r.id, r.rating, r.punctuality_rating, r.quality_rating, r.comment, r.created_at,
             reviewer.first_name as reviewer_first_name, reviewer.last_name as reviewer_last_name,
             reviewer.role as reviewer_role
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      JOIN users reviewer ON r.reviewer_id = reviewer.id
      WHERE b.product_id = $1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `, [productId, limit, offset]);

    // Получаем общее количество отзывов
    const countResult = await query(`
      SELECT COUNT(*) as total
      FROM reviews_new r
      JOIN bookings b ON r.booking_id = b.id
      WHERE b.product_id = $1
    `, [productId]);

    const total = parseInt(countResult.rows[0].total);
    const pages = Math.ceil(total / limit);

    console.log(`✅ Получено отзывов о товаре: ${reviewsResult.rows.length}`);
    res.json({
      success: true,
      reviews: reviewsResult.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages
      }
    });

  } catch (error) {
    console.error('❌ Ошибка получения отзывов о товаре:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения отзывов о товаре',
      details: error.message
    });
  }
};

// Создание отзыва о товаре
const createReviewForProduct = async (req, res) => {
  try {
    console.log('🔍 Создание отзыва о товаре...');
    const { productId, bookingId } = req.params;
    const { rating, punctuality_rating, quality_rating, comment } = req.body;
    const reviewerId = req.user.id;
    const userRole = req.user.role;

    console.log('📋 Данные отзыва о товаре:', {
      productId,
      bookingId,
      rating,
      punctuality_rating,
      quality_rating,
      comment,
      reviewerId,
      userRole
    });

    // Проверяем, что бронирование существует, завершено и относится к данному товару
    const bookingCheck = await query(`
      SELECT b.*, p.seller_id, b.client_id
      FROM bookings b
      JOIN products p ON b.product_id = p.id
      WHERE b.id = $1 AND b.product_id = $2 AND b.status = 'completed'
    `, [bookingId, productId]);

    if (bookingCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Бронирование не найдено, не завершено или не относится к данному товару'
      });
    }

    const booking = bookingCheck.rows[0];
    
    // Определяем, о ком отзыв (о продавце товара)
    let reviewedId;
    if (userRole === 'client' && booking.client_id === reviewerId) {
      reviewedId = booking.seller_id; // Клиент оставляет отзыв о продавце
    } else {
      return res.status(403).json({
        success: false,
        error: 'Недостаточно прав для оставления отзыва о товаре'
      });
    }

    // Проверяем, не оставлял ли уже отзыв для этого бронирования
    const existingReview = await query(`
      SELECT id FROM reviews_new 
      WHERE booking_id = $1 AND reviewer_id = $2 AND reviewed_id = $3
    `, [bookingId, reviewerId, reviewedId]);

    if (existingReview.rows.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'Отзыв уже оставлен для этого бронирования'
      });
    }

    // Создаем отзыв
    const reviewResult = await query(`
      INSERT INTO reviews_new (
        booking_id, reviewer_id, reviewed_id, 
        rating, punctuality_rating, quality_rating, comment
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `, [bookingId, reviewerId, reviewedId, rating, punctuality_rating, quality_rating, comment]);

    console.log('✅ Отзыв о товаре успешно создан');
    res.status(201).json({
      success: true,
      message: 'Отзыв о товаре успешно создан',
      review: reviewResult.rows[0]
    });

  } catch (error) {
    console.error('❌ Ошибка создания отзыва о товаре:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка создания отзыва о товаре',
      details: error.message
    });
  }
};

// Получение бронирований пользователя для конкретного товара
const getUserProductBookings = async (req, res) => {
  try {
    console.log('🔍 Получение бронирований пользователя для товара...');
    const { productId } = req.params;
    const userId = req.user.id;

    // Получаем бронирования пользователя для данного товара
    const bookingsResult = await query(`
      SELECT b.id, b.status, b.start_date, b.end_date, b.created_at,
             CASE 
               WHEN EXISTS (
                 SELECT 1 FROM reviews_new r 
                 WHERE r.booking_id = b.id AND r.reviewer_id = $2
               ) THEN TRUE 
               ELSE FALSE 
             END as has_review
      FROM bookings b
      WHERE b.product_id = $1 AND b.client_id = $2
      ORDER BY b.created_at DESC
    `, [productId, userId]);

    console.log(`✅ Получено бронирований: ${bookingsResult.rows.length}`);
    res.json({
      success: true,
      bookings: bookingsResult.rows
    });

  } catch (error) {
    console.error('❌ Ошибка получения бронирований пользователя для товара:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка получения бронирований пользователя для товара',
      details: error.message
    });
  }
};

module.exports = {
  createReview,
  getUserReviews,
  getRequiredReviews,
  getUserReviewStats,
  getUserPublicReviews,
  getProductReviews,
  createReviewForProduct,
  getUserProductBookings
};
