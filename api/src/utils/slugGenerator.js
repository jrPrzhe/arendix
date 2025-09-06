const db = require('../config/database');

// Генерация SEO-friendly slug
async function generateSlug(title, table, excludeId = null) {
    try {
        // Транслитерация кириллицы
        const transliterationMap = {
            'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo',
            'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm',
            'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u',
            'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'sch',
            'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
            'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ё': 'Yo',
            'Ж': 'Zh', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M',
            'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U',
            'Ф': 'F', 'Х': 'H', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Щ': 'Sch',
            'Ъ': '', 'Ы': 'Y', 'Ь': '', 'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya'
        };

        let slug = title
            .toLowerCase()
            .split('')
            .map(char => transliterationMap[char] || char)
            .join('')
            .replace(/[^a-z0-9\s-]/g, '') // Убрать все кроме букв, цифр, пробелов и дефисов
            .replace(/\s+/g, '-') // Заменить пробелы на дефисы
            .replace(/-+/g, '-') // Убрать множественные дефисы
            .replace(/^-|-$/g, ''); // Убрать дефисы в начале и конце

        // Если slug пустой, использовать fallback
        if (!slug) {
            slug = 'article-' + Date.now();
        }

        // Проверить уникальность
        let uniqueSlug = slug;
        let counter = 1;

        while (await slugExists(uniqueSlug, table, excludeId)) {
            uniqueSlug = `${slug}-${counter}`;
            counter++;
            
            // Защита от бесконечного цикла
            if (counter > 50) {
                uniqueSlug = `${slug}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
                break;
            }
        }

        return uniqueSlug;

    } catch (error) {
        console.error('Ошибка генерации slug:', error);
        // Fallback slug
        return 'article-' + Date.now();
    }
}

// Проверить существование slug в базе
async function slugExists(slug, table, excludeId = null) {
    try {
        let query = `SELECT id FROM ${table} WHERE slug = $1`;
        let params = [slug];

        if (excludeId) {
            query = `SELECT id FROM ${table} WHERE slug = $1 AND id != $2`;
            params = [slug, excludeId];
        }

        const result = await db.query(query, params);
        return result.rows.length > 0;

    } catch (error) {
        console.error('Ошибка проверки slug:', error);
        return false;
    }
}

// Генерация мета-описания из контента
function generateMetaDescription(content, maxLength = 160) {
    if (!content) return '';
    
    // Убрать HTML теги
    const plainText = content.replace(/<[^>]*>/g, '');
    
    // Убрать лишние пробелы
    const cleanText = plainText.replace(/\s+/g, ' ').trim();
    
    // Обрезать до нужной длины
    if (cleanText.length <= maxLength) {
        return cleanText;
    }
    
    // Обрезать по последнему пробелу
    const truncated = cleanText.substring(0, maxLength);
    const lastSpaceIndex = truncated.lastIndexOf(' ');
    
    if (lastSpaceIndex > 0) {
        return truncated.substring(0, lastSpaceIndex) + '...';
    }
    
    return truncated + '...';
}

// Генерация ключевых слов из контента
function generateKeywords(content, maxKeywords = 10) {
    if (!content) return [];
    
    // Убрать HTML теги
    const plainText = content.replace(/<[^>]*>/g, '');
    
    // Разбить на слова
    const words = plainText
        .toLowerCase()
        .split(/\s+/)
        .map(word => word.replace(/[^а-яёa-z]/g, ''))
        .filter(word => word.length > 3); // Только слова длиннее 3 символов
    
    // Подсчитать частоту
    const wordCount = {};
    words.forEach(word => {
        wordCount[word] = (wordCount[word] || 0) + 1;
    });
    
    // Отсортировать по частоте и взять топ
    const sortedWords = Object.entries(wordCount)
        .sort(([,a], [,b]) => b - a)
        .slice(0, maxKeywords)
        .map(([word]) => word);
    
    return sortedWords;
}

// Генерация времени чтения
function calculateReadingTime(content) {
    if (!content) return 1;
    
    // Убрать HTML теги
    const plainText = content.replace(/<[^>]*>/g, '');
    
    // Примерная скорость чтения: 200 слов в минуту
    const wordCount = plainText.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200);
    
    return Math.max(1, readingTime); // Минимум 1 минута
}

module.exports = {
    generateSlug,
    slugExists,
    generateMetaDescription,
    generateKeywords,
    calculateReadingTime
};
