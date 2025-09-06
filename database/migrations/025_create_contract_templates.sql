-- Создание таблицы для шаблонов договоров
CREATE TABLE IF NOT EXISTS contract_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    template_type VARCHAR(50) NOT NULL, -- 'delivery', 'pickup', 'both'
    html_content TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_default BOOLEAN DEFAULT FALSE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ограничения
    CONSTRAINT unique_default_per_type EXCLUDE (template_type WITH =) WHERE (is_default = TRUE),
    CONSTRAINT valid_template_type CHECK (template_type IN ('delivery', 'pickup', 'both'))
);

-- Индексы для оптимизации
CREATE INDEX IF NOT EXISTS idx_contract_templates_type ON contract_templates(template_type);
CREATE INDEX IF NOT EXISTS idx_contract_templates_active ON contract_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_contract_templates_default ON contract_templates(is_default);

-- Комментарии к таблице
COMMENT ON TABLE contract_templates IS 'Шаблоны договоров для разных типов доставки';
COMMENT ON COLUMN contract_templates.template_type IS 'Тип доставки: delivery (доставка), pickup (самовывоз), both (доставка или самовывоз)';
COMMENT ON COLUMN contract_templates.is_default IS 'Шаблон по умолчанию для данного типа доставки';

-- Создание функции для обновления времени изменения
CREATE OR REPLACE FUNCTION update_contract_templates_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Создание триггера для автоматического обновления времени
CREATE TRIGGER update_contract_templates_updated_at 
    BEFORE UPDATE ON contract_templates 
    FOR EACH ROW EXECUTE FUNCTION update_contract_templates_updated_at();

-- Вставка базовых шаблонов
INSERT INTO contract_templates (name, description, template_type, html_content, is_default, is_active) VALUES
(
    'Шаблон договора с доставкой',
    'Основной шаблон договора аренды для товаров с доставкой',
    'delivery',
    '<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Договор аренды декора</title>
  <style>
    body {
      font-family: ''Segoe UI'', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      background: #fff;
      border: 1px solid #e0e0e0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 2px solid #0056b3;
      padding-bottom: 15px;
    }
    .header h1 {
      font-size: 22px;
      color: #0056b3;
      margin: 0;
    }
    .section {
      margin-bottom: 25px;
    }
    .section h2 {
      font-size: 18px;
      color: #0056b3;
      border-bottom: 1px solid #ddd;
      padding-bottom: 5px;
      margin-bottom: 15px;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }
    .table th, .table td {
      border: 1px solid #ccc;
      padding: 10px;
      text-align: left;
      vertical-align: top;
    }
    .table th {
      background-color: #f5f8ff;
      width: 30%;
    }
    .signature-block {
      display: flex;
      justify-content: space-between;
      margin-top: 40px;
      gap: 20px;
    }
    .signature-col {
      flex: 1;
      border-top: 1px solid #000;
      padding-top: 5px;
      font-size: 14px;
    }
    .note {
      font-size: 13px;
      color: #555;
      font-style: italic;
      margin-top: 30px;
      padding: 10px;
      background: #f9f9f9;
      border-left: 4px solid #ddd;
    }
    .highlight {
      background-color: #fffacd;
      padding: 2px 4px;
      border-radius: 3px;
    }
    .agreement {
      background: #f0fdf4;
      border: 2px solid #10b981;
      padding: 10px;
      margin: 10px 0;
      border-radius: 5px;
      font-weight: bold;
      color: #065f46;
    }
    .delivery-info {
      background: #fef2f2;
      border: 2px solid #f87171;
      padding: 15px;
      margin: 20px 0;
      border-radius: 8px;
    }
    .delivery-info h3 {
      color: #dc2626;
      margin-top: 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>ДОГОВОР АРЕНДЫ ДЕКОРА С ДОСТАВКОЙ № {Номер_договора}</h1>
    <p>от «{Дата_подписания_ДД_ММ_ГГГГ}»</p>
    <p>г. {Город_подписания}</p>
  </div>

  <p>
    <strong>{ФИО_Арендодателя_или_НаименованиеЮЛ}</strong>, именуемое в дальнейшем <strong>«Арендодатель»</strong>,
    в лице {ФИО_представителя_если_ЮЛ}, действующего на основании {Устава/Доверенности},
    с одной стороны, и
  </p>

  <p>
    <strong>{ФИО_Арендатора}</strong>, паспорт: {Серия_паспорта} № {Номер_паспорта}, выдан {Кем_выдан_паспорт},
    {Дата_выдачи_паспорта}, зарегистрирован(а) по адресу: {Адрес_регистрации},
    именуемый(ая) в дальнейшем <strong>«Арендатор»</strong>, с другой стороны,
  </p>

  <p>вместе именуемые <strong>«Стороны»</strong>, заключили настоящий договор о нижеследующем:</p>

  <div class="section">
    <h2>1. Предмет договора</h2>
    <p><strong>1.1.</strong> Арендодатель предоставляет Арендатору во временное пользование следующее имущество (далее — <strong>«Декор»</strong>):</p>
    <table class="table">
      <tr>
        <th>Наименование</th>
        <td>{Название_декора}</td>
      </tr>
      <tr>
        <th>Количество</th>
        <td>{Количество}</td>
      </tr>
      <tr>
        <th>Состояние</th>
        <td>{Описание_состояния}</td>
      </tr>
      <tr>
        <th>Артикул / ID</th>
        <td>{Артикул_или_ID}</td>
      </tr>
    </table>
    <p><strong>1.2.</strong> Передача Декора осуществляется по <strong>Акту приёма-передачи</strong>, являющемуся неотъемлемой частью настоящего договора.</p>
  </div>

  <div class="delivery-info">
    <h3>🚚 УСЛОВИЯ ДОСТАВКИ</h3>
    <p><strong>Внимание!</strong> Данный договор предусматривает доставку товара по указанному адресу.</p>
    <table class="table">
      <tr>
        <th>Адрес доставки</th>
        <td>{Адрес_доставки}</td>
      </tr>
      <tr>
        <th>Стоимость доставки</th>
        <td>{Стоимость_доставки} ₽</td>
      </tr>
      <tr>
        <th>Время доставки</th>
        <td>{Время_доставки}</td>
      </tr>
      <tr>
        <th>Контактное лицо</th>
        <td>{Контактное_лицо_получатель}</td>
      </tr>
    </table>
  </div>

  <div class="section">
    <h2>2. Срок аренды</h2>
    <p><strong>2.1.</strong> Срок аренды составляет <strong>{Количество_суток} суток</strong> с «{Дата_начала_ДД_ММ_ГГГГ}» по «{Дата_окончания_ДД_ММ_ГГГГ}» включительно.</p>
    <p><strong>2.2.</strong> Доставка Декора:</p>
    <ul>
      <li><strong>Дата:</strong> {Дата_доставки_ДД_ММ_ГГГГ}</li>
      <li><strong>Адрес:</strong> {Адрес_доставки}</li>
      <li><strong>Время:</strong> {Время_доставки}</li>
      <li><strong>Способ:</strong> Курьерская доставка</li>
    </ul>
    <p><strong>2.3.</strong> Возврат Декора:</p>
    <ul>
      <li><strong>Срок:</strong> не позднее «{Дата_возврата_ДД_ММ_ГГГГ}»</li>
      <li><strong>Место:</strong> {Адрес_возврата}</li>
      <li><strong>Способ:</strong> Курьерская служба или самовывоз</li>
    </ul>
  </div>

  <div class="section">
    <h2>3. Стоимость аренды и порядок расчётов</h2>
    <p><strong>3.1.</strong> Стоимость аренды: <strong>{Сумма_аренды} ₽</strong> ({Сумма_аренды_прописью} рублей).</p>
    <p><strong>3.2.</strong> Стоимость доставки: <strong>{Стоимость_доставки} ₽</strong></p>
    <p><strong>3.3.</strong> Общая стоимость: <strong>{Общая_стоимость} ₽</strong></p>
    <p><strong>3.4.</strong> Оплата:</p>
    <ul>
      <li><strong>Предоплата:</strong> {Сумма_предоплаты} ₽ — при заключении договора.</li>
      <li><strong>Залог:</strong> {Сумма_залога} ₽ — блокируется на карте Арендатора.</li>
    </ul>
    <p><strong>3.5.</strong> Залог возвращается в течение 24 часов после возврата Декора. При повреждении — сумма может быть удержана.</p>
  </div>

  <div class="section">
    <h2>4. Права и обязанности сторон</h2>
    <p><strong>4.1. Арендодатель обязуется:</strong></p>
    <ul>
      <li>Доставить Декор в надлежащем состоянии по указанному адресу.</li>
      <li>Обеспечить своевременную доставку в согласованное время.</li>
      <li>Принять Декор обратно в установленный срок.</li>
    </ul>
    <p><strong>4.2. Арендатор обязуется:</strong></p>
    <ul>
      <li>Предоставить точный адрес и обеспечить доступ для доставки.</li>
      <li>Присутствовать при доставке или обеспечить присутствие уполномоченного лица.</li>
      <li>Использовать Декор только по назначению.</li>
      <li>Не передавать третьим лицам.</li>
      <li>Вернуть вовремя и в чистом виде.</li>
      <li>Оплатить доставку согласно тарифам.</li>
    </ul>
    <p><strong>4.3. Запрещено:</strong> использовать в агрессивных условиях (дождь, огонь), если иное не согласовано.</p>
  </div>

  <div class="section">
    <h2>5. Условия доставки</h2>
    <p><strong>5.1.</strong> Доставка осуществляется курьерской службой в рабочие дни с 9:00 до 18:00.</p>
    <p><strong>5.2.</strong> Арендатор обязан обеспечить беспрепятственный доступ к месту доставки.</p>
    <p><strong>5.3.</strong> При невозможности доставки по вине Арендатора, стоимость доставки не возвращается.</p>
    <p><strong>5.4.</strong> Факт доставки подтверждается подписью получателя или фотофиксацией.</p>
  </div>

  <div class="section">
    <h2>6. Акт приёма-передачи</h2>
    <p><strong>6.1.</strong> Факт передачи и возврата подтверждается <strong>фото- и видеофиксацией</strong> в личном кабинете на платформе <strong>{Название_платформы}</strong>.</p>
    <p><strong>6.2.</strong> Акт считается подписанным при подтверждении обеими сторонами состояния и комплектности.</p>
  </div>

  <div class="section">
    <h2>7. Ответственность сторон</h2>
    <p><strong>7.1.</strong> При повреждении/утрате — ущерб возмещается из залога.</p>
    <p><strong>7.2.</strong> За просрочку возврата — штраф: <strong>{Штраф_за_сутки} ₽ за день</strong>.</p>
    <p><strong>7.3.</strong> За задержку доставки по вине Арендодателя — компенсация 10% от стоимости аренды.</p>
    <p><strong>7.4.</strong> Платформа <strong>{Название_платформы}</strong> не является стороной договора.</p>
  </div>

  <div class="section">
    <h2>8. Разрешение споров</h2>
    <p><strong>8.1.</strong> Споры решаются переговорами.</p>
    <p><strong>8.2.</strong> При отсутствии согласия — спор передаётся в суд по месту нахождения Арендодателя (для юрлиц) или жительства Арендатора (для физлиц).</p>
  </div>

  <div class="section">
    <h2>9. Прочие условия</h2>
    <p><strong>9.1.</strong> Договор в двух экземплярах, одинаковой силы.</p>
    <p><strong>9.2.</strong> Считается заключённым с момента <strong>простой электронной подписи</strong> на платформе <strong>{Название_платформы}</strong>.</p>
    <p><strong>9.3.</strong> Подписание — нажатием кнопки «Принимаю».</p>
    <p><strong>9.4.</strong> Соответствует ст. 160 ГК РФ и ФЗ "Об электронной подписи".</p>
  </div>

  <div class="section">
    <h2>10. Реквизиты и подписи сторон</h2>
    <div class="signature-block">
      <div class="signature-col">
        <p><strong>Арендодатель</strong></p>
        <p>{ФИО_Арендодателя_или_НаименованиеЮЛ}</p>
        <p>ИНН: {ИНН_Арендодателя}</p>
        <p>Адрес: {Адрес_Арендодателя}</p>
        <p>Тел.: {Телефон_Арендодателя}</p>
        <p>Email: {Email_Арендодателя}</p>
        <br>
        <p>Подпись: ___________ /{ФИО_подписанта}/</p>
        <p>«{Дата_подписания}»</p>
        <div class="agreement">СОГЛАСЕН: {Согласие_продавца} {Дата_согласия_продавца}</div>
      </div>
      <div class="signature-col">
        <p><strong>Арендатор</strong></p>
        <p>{ФИО_Арендатора}</p>
        <p>Паспорт: {Серия_паспорта} № {Номер_паспорта}</p>
        <p>Выдан: {Кем_выдан_паспорт}, {Дата_выдачи_паспорта}</p>
        <p>Адрес: {Адрес_регистрации}</p>
        <p>Адрес доставки: {Адрес_доставки}</p>
        <p>Тел.: {Телефон_Арендатора}</p>
        <p>Email: {Email_Арендатора}</p>
        <br>
        <p>Подпись: ___________ /{ФИО_Арендатора}/</p>
        <p>«{Дата_подписания}»</p>
        <div class="agreement">СОГЛАСЕН: {Согласие_клиента} {Дата_согласия_клиента}</div>
      </div>
    </div>
  </div>

  <div class="note">
    <p><strong>Подтверждение электронной подписи:</strong></p>
    <p>Дата и время: {Дата_и_время_подписания_полностью}</p>
    <p>IP-адрес: {IP_пользователя}</p>
    <p>ID сессии: {ID_сессии}</p>
    <p>Подписано через платформу: <span class="highlight">{Название_платформы}</span></p>
  </div>
</body>
</html>',
    TRUE,
    TRUE
),
(
    'Шаблон договора самовывоза',
    'Основной шаблон договора аренды для товаров с самовывозом',
    'pickup',
    '<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Договор аренды декора</title>
  <style>
    body {
      font-family: ''Segoe UI'', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 40px auto;
      padding: 20px;
      background: #fff;
      border: 1px solid #e0e0e0;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 2px solid #0056b3;
      padding-bottom: 15px;
    }
    .header h1 {
      font-size: 22px;
      color: #0056b3;
      margin: 0;
    }
    .section {
      margin-bottom: 25px;
    }
    .section h2 {
      font-size: 18px;
      color: #0056b3;
      border-bottom: 1px solid #ddd;
      padding-bottom: 5px;
      margin-bottom: 15px;
    }
    .table {
      width: 100%;
      border-collapse: collapse;
      margin: 15px 0;
    }
    .table th, .table td {
      border: 1px solid #ccc;
      padding: 10px;
      text-align: left;
      vertical-align: top;
    }
    .table th {
      background-color: #f5f8ff;
      width: 30%;
    }
    .signature-block {
      display: flex;
      justify-content: space-between;
      margin-top: 40px;
      gap: 20px;
    }
    .signature-col {
      flex: 1;
      border-top: 1px solid #000;
      padding-top: 5px;
      font-size: 14px;
    }
    .note {
      font-size: 13px;
      color: #555;
      font-style: italic;
      margin-top: 30px;
      padding: 10px;
      background: #f9f9f9;
      border-left: 4px solid #ddd;
    }
    .highlight {
      background-color: #fffacd;
      padding: 2px 4px;
      border-radius: 3px;
    }
    .agreement {
      background: #f0fdf4;
      border: 2px solid #10b981;
      padding: 10px;
      margin: 10px 0;
      border-radius: 5px;
      font-weight: bold;
      color: #065f46;
    }
    .pickup-info {
      background: #f0f9ff;
      border: 2px solid #3b82f6;
      padding: 15px;
      margin: 20px 0;
      border-radius: 8px;
    }
    .pickup-info h3 {
      color: #1d4ed8;
      margin-top: 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>ДОГОВОР АРЕНДЫ ДЕКОРА (САМОВЫВОЗ) № {Номер_договора}</h1>
    <p>от «{Дата_подписания_ДД_ММ_ГГГГ}»</p>
    <p>г. {Город_подписания}</p>
  </div>

  <p>
    <strong>{ФИО_Арендодателя_или_НаименованиеЮЛ}</strong>, именуемое в дальнейшем <strong>«Арендодатель»</strong>,
    с одной стороны, и
  </p>

  <p>
    <strong>{ФИО_Арендатора}</strong>, именуемый(ая) в дальнейшем <strong>«Арендатор»</strong>, с другой стороны,
  </p>

  <p>вместе именуемые <strong>«Стороны»</strong>, заключили настоящий договор о нижеследующем:</p>

  <div class="section">
    <h2>1. Предмет договора</h2>
    <p><strong>1.1.</strong> Арендодатель предоставляет Арендатору во временное пользование следующее имущество (далее — <strong>«Декор»</strong>):</p>
    <table class="table">
      <tr>
        <th>Наименование</th>
        <td>{Название_декора}</td>
      </tr>
      <tr>
        <th>Количество дней</th>
        <td>{Количество_суток}</td>
      </tr>
      <tr>
        <th>Период аренды</th>
        <td>{Дата_начала_ДД_ММ_ГГГГ} - {Дата_окончания_ДД_ММ_ГГГГ}</td>
      </tr>
    </table>
  </div>

  <div class="pickup-info">
    <h3>📍 УСЛОВИЯ САМОВЫВОЗА</h3>
    <p><strong>Внимание!</strong> Данный договор предусматривает самостоятельный вывоз товара покупателем.</p>
    <table class="table">
      <tr>
        <th>Адрес самовывоза</th>
        <td>{Адрес_самовывоза}</td>
      </tr>
      <tr>
        <th>Время работы</th>
        <td>{Время_работы_склада}</td>
      </tr>
      <tr>
        <th>Контактное лицо</th>
        <td>{Контактное_лицо_выдача}</td>
      </tr>
      <tr>
        <th>Телефон</th>
        <td>{Телефон_склада}</td>
      </tr>
    </table>
  </div>

  <div class="section">
    <h2>2. Срок аренды</h2>
    <p><strong>2.1.</strong> Срок аренды составляет <strong>{Количество_суток} суток</strong> с «{Дата_начала_ДД_ММ_ГГГГ}» по «{Дата_окончания_ДД_ММ_ГГГГ}» включительно.</p>
    <p><strong>2.2.</strong> Получение Декора:</p>
    <ul>
      <li><strong>Дата:</strong> {Дата_получения_ДД_ММ_ГГГГ}</li>
      <li><strong>Место:</strong> {Адрес_самовывоза}</li>
      <li><strong>Время:</strong> {Время_получения}</li>
      <li><strong>Способ:</strong> Самовывоз</li>
    </ul>
    <p><strong>2.3.</strong> Возврат Декора:</p>
    <ul>
      <li><strong>Срок:</strong> не позднее «{Дата_возврата_ДД_ММ_ГГГГ}»</li>
      <li><strong>Место:</strong> {Адрес_возврата}</li>
      <li><strong>Время:</strong> в рабочие часы</li>
      <li><strong>Способ:</strong> Самостоятельно</li>
    </ul>
  </div>

  <div class="section">
    <h2>3. Стоимость аренды и порядок расчётов</h2>
    <p><strong>3.1.</strong> Стоимость аренды: <strong>{Сумма_аренды} ₽</strong></p>
    <p><strong>3.2.</strong> Залог: <strong>{Сумма_залога} ₽</strong></p>
    <p><strong>3.3.</strong> Оплата производится полностью при получении товара.</p>
    <p><strong>3.4.</strong> Залог возвращается в течение 24 часов после возврата Декора в надлежащем состоянии.</p>
  </div>

  <div class="section">
    <h2>4. Права и обязанности сторон</h2>
    <p><strong>4.1. Арендодатель обязуется:</strong></p>
    <ul>
      <li>Подготовить Декор к выдаче в надлежащем состоянии.</li>
      <li>Обеспечить возможность получения в указанное время.</li>
      <li>Принять Декор обратно в установленный срок.</li>
    </ul>
    <p><strong>4.2. Арендатор обязуется:</strong></p>
    <ul>
      <li>Прибыть за товаром в согласованное время.</li>
      <li>Предъявить документ, удостоверяющий личность.</li>
      <li>Осмотреть товар при получении и сообщить о выявленных недостатках.</li>
      <li>Использовать Декор только по назначению.</li>
      <li>Не передавать третьим лицам.</li>
      <li>Вернуть вовремя и в чистом виде.</li>
    </ul>
    <p><strong>4.3. Запрещено:</strong> использовать в агрессивных условиях (дождь, огонь), если иное не согласовано.</p>
  </div>

  <div class="section">
    <h2>5. Условия самовывоза</h2>
    <p><strong>5.1.</strong> Получение товара осуществляется лично Арендатором или его представителем по доверенности.</p>
    <p><strong>5.2.</strong> При получении Арендатор обязан проверить комплектность и состояние товара.</p>
    <p><strong>5.3.</strong> Претензии по состоянию товара принимаются только при получении.</p>
    <p><strong>5.4.</strong> Арендатор самостоятельно обеспечивает транспортировку товара.</p>
  </div>

  <div class="section">
    <h2>6. Акт приёма-передачи</h2>
    <p><strong>6.1.</strong> Факт передачи и возврата подтверждается <strong>фото- и видеофиксацией</strong> в личном кабинете на платформе <strong>{Название_платформы}</strong>.</p>
    <p><strong>6.2.</strong> Акт считается подписанным при подтверждении обеими сторонами состояния и комплектности.</p>
  </div>

  <div class="section">
    <h2>7. Ответственность сторон</h2>
    <p><strong>7.1.</strong> При повреждении/утрате — ущерб возмещается из залога.</p>
    <p><strong>7.2.</strong> За просрочку возврата — штраф: <strong>{Штраф_за_сутки} ₽ за день</strong>.</p>
    <p><strong>7.3.</strong> За неявку в согласованное время получения без предупреждения — удержание 50% предоплаты.</p>
    <p><strong>7.4.</strong> Платформа <strong>{Название_платформы}</strong> не является стороной договора.</p>
  </div>

  <div class="section">
    <h2>8. Разрешение споров</h2>
    <p><strong>8.1.</strong> Споры решаются переговорами.</p>
    <p><strong>8.2.</strong> При отсутствии согласия — спор передаётся в суд по месту нахождения Арендодателя.</p>
  </div>

  <div class="section">
    <h2>9. Прочие условия</h2>
    <p><strong>9.1.</strong> Договор в двух экземплярах, одинаковой силы.</p>
    <p><strong>9.2.</strong> Считается заключённым с момента <strong>простой электронной подписи</strong> на платформе <strong>{Название_платформы}</strong>.</p>
    <p><strong>9.3.</strong> Подписание — нажатием кнопки «Принимаю».</p>
    <p><strong>9.4.</strong> Соответствует ст. 160 ГК РФ и ФЗ "Об электронной подписи".</p>
  </div>

  <div class="section">
    <h2>10. Реквизиты и подписи сторон</h2>
    <div class="signature-block">
      <div class="signature-col">
        <p><strong>Арендодатель</strong></p>
        <p>{ФИО_Арендодателя_или_НаименованиеЮЛ}</p>
        <p>Адрес склада: {Адрес_самовывоза}</p>
        <p>Тел.: {Телефон_Арендодателя}</p>
        <p>Email: {Email_Арендодателя}</p>
        <br>
        <p>Подпись: ___________ /{ФИО_Арендодателя_или_НаименованиеЮЛ}/</p>
        <p>«{Дата_подписания_ДД_ММ_ГГГГ}»</p>
        <div class="agreement">СОГЛАСЕН: {Согласие_продавца} {Дата_согласия_продавца}</div>
      </div>
      <div class="signature-col">
        <p><strong>Арендатор</strong></p>
        <p>{ФИО_Арендатора}</p>
        <p>Тел.: {Телефон_Арендатора}</p>
        <p>Email: {Email_Арендатора}</p>
        <br>
        <p>Подпись: ___________ /{ФИО_Арендатора}/</p>
        <p>«{Дата_подписания_ДД_ММ_ГГГГ}»</p>
        <div class="agreement">СОГЛАСЕН: {Согласие_клиента} {Дата_согласия_клиента}</div>
      </div>
    </div>
  </div>

  <div class="note">
    <p><strong>Подтверждение электронной подписи:</strong></p>
    <p>Дата и время: {Дата_и_время_подписания_полностью}</p>
    <p>IP-адрес: {IP_пользователя}</p>
    <p>ID сессии: {ID_сессии}</p>
    <p>Подписано через платформу: <span class="highlight">{Название_платформы}</span></p>
  </div>
</body>
</html>',
    TRUE,
    TRUE
);

