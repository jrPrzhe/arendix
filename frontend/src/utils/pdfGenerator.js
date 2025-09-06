import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Генерирует PDF из HTML элемента с помощью html2canvas и jsPDF
 * @param {HTMLElement} element - HTML элемент для преобразования в PDF
 * @param {string} filename - Имя файла PDF (без расширения)
 * @param {Object} options - Дополнительные опции
 * @returns {Promise<void>}
 */
export const generatePDFFromElement = async (element, filename = 'document', options = {}) => {
  try {
    console.log('🔄 Начинаю генерацию PDF...');
    console.log('📐 Размеры элемента:', {
      offsetWidth: element.offsetWidth,
      offsetHeight: element.offsetHeight,
      scrollWidth: element.scrollWidth,
      scrollHeight: element.scrollHeight
    });
    
    // Проверяем, что элемент не пустой
    if (!element || element.offsetWidth === 0 || element.offsetHeight === 0) {
      throw new Error('Элемент пустой или имеет нулевые размеры');
    }
    
    const defaultOptions = {
      // Опции для html2canvas
      canvas: {
        scale: 2, // Увеличиваем разрешение для лучшего качества
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        scrollX: 0,
        scrollY: 0,
        width: element.scrollWidth || element.offsetWidth,
        height: element.scrollHeight || element.offsetHeight
      },
      // Опции для PDF
      pdf: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
        compress: true
      },
      // Опции для изображения
      image: {
        type: 'JPEG',
        quality: 0.95
      }
    };

    const config = {
      canvas: { ...defaultOptions.canvas, ...options.canvas },
      pdf: { ...defaultOptions.pdf, ...options.pdf },
      image: { ...defaultOptions.image, ...options.image }
    };

    console.log('📸 Создаю снимок HTML элемента...');
    
    // Создаем снимок HTML элемента
    const canvas = await html2canvas(element, config.canvas);
    
    console.log('📄 Создаю PDF документ...');
    
    // Создаем PDF документ
    const pdf = new jsPDF(config.pdf);
    
    // Получаем размеры страницы PDF (A4 в мм)
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    
    // Получаем размеры изображения
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    
    // Вычисляем масштаб для подгонки под A4
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const scaledWidth = imgWidth * ratio;
    const scaledHeight = imgHeight * ratio;
    
    // Центрируем изображение на странице
    const x = (pdfWidth - scaledWidth) / 2;
    const y = (pdfHeight - scaledHeight) / 2;
    
    console.log('🖼️ Добавляю изображение в PDF...');
    
    // Преобразуем canvas в изображение
    const imgData = canvas.toDataURL(`image/${config.image.type.toLowerCase()}`, config.image.quality);
    
    // Если контент не помещается на одну страницу, разбиваем на несколько
    if (scaledHeight > pdfHeight) {
      let remainingHeight = scaledHeight;
      let yOffset = 0;
      let pageNumber = 1;
      
      while (remainingHeight > 0) {
        const pageHeight = Math.min(remainingHeight, pdfHeight);
        
        if (pageNumber > 1) {
          pdf.addPage();
        }
        
        // Создаем обрезанное изображение для текущей страницы
        const cropCanvas = document.createElement('canvas');
        const cropCtx = cropCanvas.getContext('2d');
        
        cropCanvas.width = imgWidth;
        cropCanvas.height = pageHeight / ratio;
        
        cropCtx.drawImage(
          canvas, 
          0, yOffset / ratio, 
          imgWidth, pageHeight / ratio,
          0, 0, 
          imgWidth, pageHeight / ratio
        );
        
        const cropImgData = cropCanvas.toDataURL(`image/${config.image.type.toLowerCase()}`, config.image.quality);
        
        pdf.addImage(cropImgData, config.image.type, x, 0, scaledWidth, pageHeight);
        
        remainingHeight -= pageHeight;
        yOffset += pageHeight;
        pageNumber++;
      }
    } else {
      // Контент помещается на одну страницу
      pdf.addImage(imgData, config.image.type, x, y, scaledWidth, scaledHeight);
    }
    
    console.log('💾 Сохраняю PDF файл...');
    
    // Сохраняем PDF
    pdf.save(`${filename}.pdf`);
    
    console.log('✅ PDF успешно сгенерирован!');
    
    return pdf;
    
  } catch (error) {
    console.error('❌ Ошибка генерации PDF:', error);
    throw error;
  }
};

/**
 * Генерирует PDF из HTML строки
 * @param {string} htmlString - HTML строка
 * @param {string} filename - Имя файла PDF
 * @param {Object} options - Дополнительные опции
 * @returns {Promise<void>}
 */
export const generatePDFFromHTML = async (htmlString, filename = 'document', options = {}) => {
  try {
    console.log('🔄 Создаю временный элемент для HTML...');
    console.log('📄 HTML содержимое:', htmlString.substring(0, 500) + '...');
    
    // Проверяем, что HTML не пустой
    if (!htmlString || htmlString.trim().length === 0) {
      throw new Error('HTML содержимое пустое');
    }
    
    // Создаем временный контейнер
    const tempContainer = document.createElement('div');
    tempContainer.innerHTML = htmlString;
    
    // Применяем стили для корректного отображения
    Object.assign(tempContainer.style, {
      position: 'absolute',
      top: '-9999px',
      left: '-9999px',
      width: '800px', // Фиксированная ширина вместо 210mm
      backgroundColor: '#ffffff',
      padding: '20px',
      margin: '0',
      fontFamily: '"Segoe UI", Arial, sans-serif',
      lineHeight: '1.6',
      color: '#333',
      fontSize: '14px'
    });
    
    // Добавляем в DOM для рендеринга
    document.body.appendChild(tempContainer);
    
    try {
      // Ждем полной загрузки контента и рендеринга
      await new Promise(resolve => setTimeout(resolve, 500));
      
      console.log('📐 Размеры контейнера:', {
        width: tempContainer.offsetWidth,
        height: tempContainer.offsetHeight,
        scrollWidth: tempContainer.scrollWidth,
        scrollHeight: tempContainer.scrollHeight
      });
      
      // Генерируем PDF
      const pdf = await generatePDFFromElement(tempContainer, filename, options);
      
      return pdf;
    } finally {
      // Удаляем временный элемент
      if (document.body.contains(tempContainer)) {
        document.body.removeChild(tempContainer);
      }
    }
    
  } catch (error) {
    console.error('❌ Ошибка генерации PDF из HTML:', error);
    throw error;
  }
};

/**
 * Генерирует превью PDF в виде изображения
 * @param {HTMLElement} element - HTML элемент
 * @param {Object} options - Опции для html2canvas
 * @returns {Promise<string>} - Data URL изображения
 */
export const generatePDFPreview = async (element, options = {}) => {
  try {
    console.log('🖼️ Генерирую превью PDF...');
    
    const defaultOptions = {
      scale: 1,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: element.scrollWidth,
      height: element.scrollHeight
    };
    
    const config = { ...defaultOptions, ...options };
    
    const canvas = await html2canvas(element, config);
    const dataURL = canvas.toDataURL('image/png', 0.8);
    
    console.log('✅ Превью сгенерировано!');
    
    return dataURL;
    
  } catch (error) {
    console.error('❌ Ошибка генерации превью:', error);
    throw error;
  }
};

/**
 * Генерирует PDF контракта с данными
 * @param {Object} contractData - Данные для заполнения шаблона
 * @param {string} templateHTML - HTML шаблон контракта
 * @param {string} filename - Имя файла
 * @returns {Promise<void>}
 */
export const generateContractPDF = async (contractData, templateHTML, filename = 'contract') => {
  try {
    console.log('📋 Генерирую PDF контракта...');
    console.log('📊 Данные контракта:', contractData);
    console.log('📄 HTML шаблон:', templateHTML);
    console.log('📁 Имя файла:', filename);
    
    // Заполняем шаблон данными
    let filledTemplate = templateHTML;
    
    // Заменяем все плейсхолдеры на реальные данные
    Object.keys(contractData).forEach(key => {
      const placeholder = new RegExp(`\\{${key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\}`, 'g');
      const value = contractData[key] || '[Не заполнено]';
      console.log(`🔄 Заменяю плейсхолдер {${key}} на значение: ${value}`);
      filledTemplate = filledTemplate.replace(placeholder, value);
    });
    
    // Заменяем оставшиеся незаполненные плейсхолдеры
    filledTemplate = filledTemplate.replace(/\{[^}]+\}/g, '[Не заполнено]');
    
    console.log('✅ Заполненный шаблон:', filledTemplate);
    
    // Генерируем PDF
    const pdf = await generatePDFFromHTML(filledTemplate, filename, {
      canvas: {
        scale: 2,
        useCORS: true,
        allowTaint: true
      },
      pdf: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait'
      }
    });
    
    console.log('✅ PDF контракта сгенерирован!');
    
    return pdf;
    
  } catch (error) {
    console.error('❌ Ошибка генерации PDF контракта:', error);
    throw error;
  }
};

export default {
  generatePDFFromElement,
  generatePDFFromHTML,
  generatePDFPreview,
  generateContractPDF
};