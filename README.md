# Qazaq Dastarkhan — казахская национальная кухня

Статический сайт (HTML/CSS/Vanilla JS), 14 рецептов. Все пути относительные.

## Что заменить перед защитой
- `images/dishes/*.svg` и `images/steps/*.svg` — иллюстрации-заглушки. Замените реальными фото (JPG/WebP) и поправьте пути `img` в `js/data.js`.
- `js/app.js` → объект `VIDEOS`: вставьте ID ролика YouTube или путь к mp4 для каждого блюда.

## Деплой: Azure Static Web Apps
1. Создайте репозиторий GitHub и загрузите содержимое этой папки в корень.
2. Azure Portal → Create a resource → Static Web App (план Free, подписка Azure for Students).
3. Source: GitHub, выберите репозиторий и ветку. Build preset: Custom, App location: `/`, Output location: пусто.
4. После деплоя откроется URL вида `*.azurestaticapps.net`.

## Деплой: AWS S3
1. S3 → Create bucket (снять Block all public access).
2. Загрузить все файлы с сохранением папок.
3. Properties → Static website hosting → Enable, Index document: `index.html`.
4. Permissions → Bucket policy: разрешить `s3:GetObject` для `*` на `arn:aws:s3:::ИМЯ_БАКЕТА/*`.

## Реальные фото блюд
1. Сохраните фото в `images/dishes/<id>.jpg` (например `beshbarmak.jpg`), 3:2, около 900×600 px.
2. Фото шагов (по желанию): `images/steps/<id>-1.jpg`, `<id>-2.jpg` и т.д.
3. Добавьте id блюда в `PHOTO_DISHES` (фото блюда) и/или в `PHOTO_STEPS` (фото шагов) в начале `js/app.js`.
Id: beshbarmak, kuyrdak, kazy, baursaki, shelpek, kattama, zhent, talkan, nauryz, sorpa, shai.
