# Трекер расходов

Простое веб-приложение для отслеживания личных расходов с использованием Supabase.

## Функциональность

- ✅ Добавление расходов с полями: сумма, категория, описание, дата
- ✅ Категории: еда, транспорт, развлечения, спорт, лекарства, подарки, другое
- ✅ Отображение списка всех расходов
- ✅ Подсчет общей суммы расходов
- ✅ Автоматическое обновление в реальном времени

## Настройка

### 1. Настройка таблицы в Supabase

Убедитесь, что в вашей базе данных Supabase создана таблица `expenses` со следующими полями:

```sql
CREATE TABLE expenses (
    id BIGSERIAL PRIMARY KEY,
    amount DECIMAL(10, 2) NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. Настройка Row Level Security (RLS)

Если вы хотите, чтобы данные были публично доступны для чтения и записи (для тестирования):

```sql
-- Включить RLS
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Разрешить всем вставлять данные
CREATE POLICY "Enable insert for all users" ON expenses
    FOR INSERT
    TO public
    WITH CHECK (true);

-- Разрешить всем читать данные
CREATE POLICY "Enable read access for all users" ON expenses
    FOR SELECT
    TO public
    USING (true);
```

### 3. Получение учетных данных Supabase

1. Войдите в [Supabase Dashboard](https://app.supabase.com)
2. Выберите ваш проект
3. Перейдите в Settings → API
4. Скопируйте:
   - **Project URL** (например: `https://xxxxx.supabase.co`)
   - **anon/public key** (ваш анонимный ключ)

### 4. Настройка приложения

Откройте файл `app.js` и замените значения в начале файла:

```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_URL'; // Вставьте ваш Project URL
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY'; // Вставьте ваш anon key
```

## Запуск приложения

Просто откройте файл `index.html` в браузере или используйте локальный сервер:

```bash
# Используя Python
python -m http.server 8000

# Используя Node.js (с установленным http-server)
npx http-server

# Используя PHP
php -S localhost:8000
```

Затем откройте в браузере: `http://localhost:8000`

## Структура проекта

```
.
├── index.html    # Основная HTML-страница
├── style.css     # Стили приложения
├── app.js        # Логика и интеграция с Supabase
└── README.md     # Этот файл
```

## Использование

1. Заполните форму:
   - **Сумма**: введите сумму расхода
   - **Категория**: выберите категорию из выпадающего списка
   - **Описание**: добавьте краткое описание расхода
   - **Дата**: выберите дату (по умолчанию - сегодня)

2. Нажмите "Добавить расход"

3. Расход появится в списке ниже, и общая сумма обновится автоматически

## Возможные проблемы

### Ошибка CORS
Если вы открываете `index.html` напрямую через `file://`, могут возникнуть проблемы с CORS. Используйте локальный сервер.

### Ошибка подключения к Supabase
Проверьте:
- Правильность URL и ключа API в `app.js`
- Создана ли таблица `expenses` в базе данных
- Настроены ли правильно политики RLS

### Данные не сохраняются
Проверьте в Supabase Dashboard:
- Настройки RLS для таблицы `expenses`
- Логи в разделе Logs → Database

## Дальнейшие улучшения

- Добавить возможность редактирования и удаления расходов
- Фильтрация по категориям и датам
- Графики и статистика расходов
- Экспорт данных в CSV/Excel
- Аутентификация пользователей
