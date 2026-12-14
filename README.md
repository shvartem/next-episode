# React + TypeScript + Vite

Описание структуры и слоёв проекта: [архитектура](docs/architecture.md).

This template provides a minimal setup to get React working in Vite with HMR and ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).


## Запуск API и фронтенда

Используйте Node.js 26 из `.nvmrc` и установите зависимости командой `npm ci`.
Запустите `npm run start:api` и `npm start` в разных терминалах.
Vite пересылает запросы `/api` на порт 3001.

API запускается отдельно командой `npm run start:api` и принимает порт из
`PORT`. Для сборок GitHub Pages и PR-превью задайте переменную репозитория
`VITE_API_BASE_URL` с HTTPS-адресом API, включая путь `/api` без завершающего
слеша, и запустите сборку заново.

Кнопка с шестерёнкой справа вверху открывает настройки. Переключатель
«New card design» меняет дизайн карточек в поиске и избранном. После перезагрузки страницы снова показывается старый дизайн.

`GET /api/shows?q=girls&genre=Drama&page=2` возвращает страницу результатов.
Параметры `genre` и `page` необязательны. Кеш успешных поисков TVmaze живёт
пять минут в памяти процесса API. Проверки запускаются командой `npm run test:api`.

`POST /api/session` принимает JSON с полем `email` и возвращает `{ email, token, canReadAnalytics }`.
`GET /api/session` проверяет текущую сессию, а `DELETE /api/session` завершает её.
Email используется как идентификатор без проверки владения адресом.

Сервер вычисляет `canReadAnalytics` при создании и чтении сессии. Для доступа к
`GET /api/analytics` нужен действующий токен сессии с адресом, содержащим `admin`
без учёта регистра. Клиент использует флаг для отображения страницы и ссылки.
Отправка событий через `POST /api/analytics` доступна и гостям.

`GET /api/favorites` читает коллекцию, `PUT /api/favorites/:showId` добавляет
карточку, а `DELETE /api/favorites/:showId` удаляет её. GET возвращает
`{ items, count }`, PUT возвращает `{ item }` со статусом `201 Created` при
создании записи или `200 OK` при повторном добавлении. DELETE возвращает
`204 No Content` без тела.
Для доступа к избранному передаётся
`Authorization: Bearer <token>`. Backend хранит сессии и коллекции по email
в памяти процесса. Выход завершает сессию, а коллекция сохраняется до
перезапуска API.

## Фича-флаги API

`GET /api/feature-flags` возвращает текущие значения всех флагов.
Чтобы изменить флаг из браузера, запустите локальный API командой
`npm run start:api` и откройте
`http://localhost:3001/api/feature-flags/set/isNewCardDesign?enabled=true`.
Для выключения укажите `enabled=false`. Запись доступна без авторизации и меняет флаг для всех клиентов API.
Значения хранятся в памяти процесса и сбрасываются при перезапуске.

`GET /api/events` открывает SSE-поток. При подключении и после
каждого фактического изменения сервер отправляет стандартное SSE-событие
`message`. В `event.data` приходит JSON-объект с типом сообщения и полным
снимком флагов в `payload`.

```json
{"type":"featureFlags.snapshot","payload":{"isNewCardDesign":true}}
```

Служебный комментарий отправляется каждые 15 секунд.
