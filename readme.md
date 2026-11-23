```
boho-dreads/
├── client/                         # Фронтенд на React (Vite)
│   ├── public/
│   │   └── images/                 # Статические картинки (лого, фоны)
│   ├── src/
│   │   ├── api/                    # Запросы к бэкенду (axios / fetch с токенами)
│   │   │   └── shopApi.js
│   │   ├── assets/
│   │   │   └── styles/             # Базовые переменные и сбросы
│   │   │       ├── _variables.css
│   │   │       └── global.css
│   │   ├── components/             # Переиспользуемые БЭМ-компоненты (JSX + CSS)
│   │   │   ├── Header/
│   │   │   │   ├── Header.jsx
│   │   │   │   └── Header.css      # Классы .header, .logo, .nav, .cart-btn
│   │   │   ├── Footer/
│   │   │   └── ProductCard/
│   │   ├── pages/                  # Страницы сайта
│   │   │   ├── HomePage/
│   │   │   │   ├── HomePage.jsx
│   │   │   │   └── sections/       # Секции главной (Hero, Services и т.д.)
│   │   │   │       ├── Hero.jsx
│   │   │   │       └── Hero.css    # Классы .hero, .badge, .btn
│   │   │   ├── ShopPage/
│   │   │   └── AdminPage/          # Закрытая панель управления товарами
│   │   ├── context/                # Глобальное состояние (корзина, язык RU/RO)
│   │   │   └── CartContext.jsx
│   │   ├── App.jsx                 # Роутинг (React Router)
│   │   └── main.jsx
│   ├── .env                        # Только публичные переменные (VITE_API_URL)
│   └── package.json
│
├── server/                         # Бэкенд API (Node.js + Express)
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js               # Подключение к MySQL (пул соединений)
│   │   ├── controllers/            # Логика обработки запросов
│   │   │   ├── authController.js   # Вход в админку
│   │   │   ├── productController.js
│   │   │   └── orderController.js
│   │   ├── middleware/             # Прослойки безопасности
│   │   │   ├── authMiddleware.js   # Проверка JWT-токена админа
│   │   │   ├── rateLimiter.js      # Защита от DDoS и брутфорса
│   │   │   └── validate.js         # Валидация входящих данных (Joi / Zod)
│   │   ├── routes/                 # API-маршруты (/api/products, /api/orders)
│   │   ├── utils/
│   │   │   └── upload.js           # Безопасная загрузка фото товаров (Multer)
│   │   └── app.js                  # Настройка Express, Helmet, CORS
│   ├── uploads/                    # Загруженные фото товаров
│   ├── .env                        # Пароли БД и JWT-секреты (ВНЕ Git!)
│   └── package.json
│
└── .gitignore                      # Исключает node_modules, .env, uploads/
```