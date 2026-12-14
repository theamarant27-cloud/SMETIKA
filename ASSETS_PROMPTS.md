# Визуальные материалы SMETIKA

## Как заменить снимки интерфейса

Все пути в таблице отсчитываются от `assets/images/screenshots/`. Подготовьте WebP без персональных данных, желательно по одному объекту. Размеры в пикселях относятся к содержимому рамки. Геометрия блока сохраняется при любой картинке, браузер вписывает её целиком. Увеличение открывается по клику или Enter, закрывается по Escape.

| Слот | Путь | Размер | Материал для замены | Сейчас |
|---|---|---|---|---|
| S01 | review-plan.webp | 1600×1000 | Слева PDF, справа распознанные значения | Резерв |
| S02 | excel-confidence.webp | 1500×1000 | Реальные отметки достоверности в Excel | Фрагмент листа подготовительных работ из видео, 02:04 |
| S03 | upload-pdf.webp | 1920×1080 | Форма загрузки плана | Кадр из видео, 00:33 |
| S04 | recognition.webp | 1920×1080 | Таблица с номерами и площадями помещений | Обработка PDF из видео, 00:40 |
| S05 | estimate-result.webp | 1920×1080 | Смета с итогами по помещениям | Фрагмент Excel из видео, 01:40 |
| S06 | project-kanban.webp | 1600×1000 | Объект и канбан с задачами | Резерв |
| S07 | work-report.webp | 1500×1000 | Акт с расценками и позициями | Резерв |

1. Для S02–S05 достаточно заменить файл под тем же именем. Иллюстрации получены из существующего `Promo_video.mp4`. В S02 цвет относится к замечаниям по предварительным оценкам. Для демонстрации всех статусов замените его актуальной таблицей.
2. Для S01, S06 и S07 добавьте файл, найдите в `index.html` элемент с соответствующим `data-shot` и добавьте ему атрибут `data-src`. Например, для S01 укажите `data-src="assets/images/screenshots/review-plan.webp"`.
3. Проверьте подпись в figcaption и увеличение в браузере. Если файл пропал, остаётся номер слота.
4. Интерфейс, документы, фотографии и отзывы клиентов не генерировать. Использовать реальные материалы владельца.

Постер видео взят из того же ролика на 00:09. Русская дорожка WebVTT экспортирована из встроенных субтитров с исправлениями заметных опечаток. Перед публикацией рекомендуется прослушать запись и сверить субтитры с речью.

## Предметные изображения

G01 и G02 созданы встроенным инструментом imagegen. Формат хранения WebP. Для повторной генерации ниже приведены исходные промпты. Все файлы расположены в `assets/images/`.

### G01 · textures/mineral.webp · 1024×1024

Рельеф плиты и цвет материала для 3D. Для бесшовности проверить повторение 2×2, удалить кадры с заметными границами.

> Square seamless physically based material texture for a suspended acoustic ceiling panel. Perfectly flat orthographic scan of a 30 by 30 cm portion of crisp warm-white mineral fibre tile, tiny sparse irregular pinholes and fine shallow fissures subtly visible, homogenous white matte surface, diffuse uniform illumination, no perspective, no shadows, no lines, no edges, no text, no other objects, full bleed, very realistic fine relief.

### G02 · generated/connector.webp · 1920×1200

Статичный вид сцены стыковки. Размер файла после экспорта 16:10. Проверить сопряжение профилей и положение соединителя. Это иллюстрация для лендинга, геометрические размеры для монтажа из неё получать нельзя.

> Landscape 16:10 edge-to-edge macro studio product photo for an architectural industrial website. Dramatic close-up from slightly above the junction of a white mineral acoustic suspended ceiling tile and silver inverted T metal ceiling grid, one white T-runner profile intersects a second one at right angles, a small stamped vivid vermilion orange metal connector tab clicks into its slot. The tile's finely stippled face and square edge are perched against the ledge, the slim metallic flanges and subtle punched holes, precise folds and silhouette are clear. Composition fills frame diagonally, connector on right third, soft light grey negative space upper left. Premium photorealistic engineering catalogue, soft grey-white studio, tactile matte white materials, subtle ambient occlusion and natural shadows, high detail. No room, no text, no graphics, no people, no brands.

### G03 · generated/cta.webp · 1200×1500

В этой версии использовано вертикальное кадрирование G02. Для отдельной генерации сохранить материал и освещение G02.

> Portrait 4:5 macro studio photograph of a suspended T-grid ceiling profile junction. A stamped vermilion orange mechanical clip locks into the white painted runner, brushed galvanized edges and textured white ceiling tile. Place the junction along the lower right edge so a centered white form can cover the middle. Neutral architectural grey background, soft daylight, crisp catalogue lighting. No text, no hands, no logos.

### G04 · fallbacks/connector-mobile.webp · 1200×900

В этой версии использовано кадрирование G02 в 4:3. Отдельный промпт для альтернативного ракурса.

> Landscape 4:3 tactile industrial product close-up, white mineral ceiling tile resting on two orthogonal light grey T-shaped suspension profiles, a vermilion locking tab visible at the center right. Clean matte materials, soft broad diffused studio light. Leave quiet space in the upper left and lower right for HTML labels. No letters, people or logos.

Если замена не проходит визуальную проверку, сохранить текущую версию. Использовать одинаковый тип поверхности и направление света во всех трёх кадрах.

## Генерируемая графика

- Hero и потолочный узел работают на локальном Three.js 0.180.0. Первый кадр Hero экспортирован из собственной сцены с прозрачностью. Статичные файлы `fallbacks/hero.webp` и `fallbacks/hero-mobile.webp` имеют соотношение сторон 2,05:1, мобильный вариант шириной 1000 px.
- На экранах до 767 px, при reduced motion, экономии трафика или недоступном WebGL остаются статичные виды. На компьютере после первого взаимодействия подключается видимая сцена. Повторная отрисовка происходит при прокрутке, смене темы и движении указателя.
- Векторная библиотека — `assets/svg/drawings.svg`. Штрихкоды, линейки и сетки нарисованы CSS. Радиальная схема создаётся модулем `js/graphics/radial-diagram.js`.
- Шрифты Inter Tight, Manrope и IBM Plex Mono взяты из Fontsource. Лицензии хранятся рядом с файлами. Изменять цветовые переменные следует в начале `css/site.css`.
