---
title: Лендинг SMETIKA
category: entity
updated: 2026-12-14
sources: [index.html, js/lead-form.js, js/preview.js, LOCAL_PREVIEW.md, QA_REPORT.md]
---

# Лендинг SMETIKA

Редизайн в локальной ветке `redesign/industrial-ref` от `c0afa4f`. Ветка не опубликована. Действующая настройка GitHub Pages привязана к push в main или ручному запуску workflow.

## Просмотр и материалы

Статическая разметка, отдельные CSS и JS, Inter Tight, Manrope и IBM Plex Mono в локальных WOFF2. Локальный Three.js отвечает за изометрический Hero и узел потолка. Резервные изображения для мобильных и reduced motion. Закреплена палитра reference. Блок 03 содержит шесть карточек возможностей. Цена внедрения под ключ от 250 000 ₽. Все семь снимков обновлены по демопанели и тестовой книге BULAR.

[Локальный запуск](../../LOCAL_PREVIEW.md) · [Слоты и генерация](../../ASSETS_PROMPTS.md) · [Проверки](../../QA_REPORT.md).

## Форма и аналитика

- Все шесть CTA ведут к одной форме. Поля name и contact обязательны, PDF необязателен, website скрыт. Проверяется 10–15 цифр после удаления пробелов, плюсов, скобок и дефисов.
- На внешнем хосте включены Cloudflare Turnstile и Яндекс Метрика 109376168. В обычном локальном режиме на loopback JavaScript отключает внешние вызовы и имитирует отправку.
- Первый POST отправляет name, contact, website, cf-turnstile-response и при наличии файла pdf_name. Поле company отсутствует. Метки UTM доступны Метрике в URL страницы и не входят в FormData.
- Второй POST отправляет name, contact и бинарный pdf после успеха первого. При ошибке файла сохраняется статус принятой заявки, предлагается прямая связь через Telegram.
- Прямой контакт — @DAmarketolog, почта — daniil@smetika.pro. Ссылки на продуктового бота нет.

Связанные страницы — [[concepts/lead-flow]], [[concepts/pdf-flow]], [[entities/n8n-workflows]].
