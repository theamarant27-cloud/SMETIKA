---
title: Путь заявки (Lead Flow)
category: concept
updated: 2026-12-14
sources: [index.html, js/lead-form.js, n8n workflows XhWUaX1NSLH1yrrx]
---

# Путь заявки (Lead Flow)

Полный жизненный цикл заявки — от нажатия кнопки до получения уведомления.

---

## Диаграмма

```
Пользователь нажимает "Получить мой бесплатный расчёт"
        │
        ▼
[Валидация телефона (JS)]
  ✗ → показать ошибку под полем, не отправлять
  ✓ → продолжить
        │
        ▼
[FormData: name, contact, cf-turnstile-response, website, pdf_name?]
FormData.delete("pdf")  ← PDF удаляется из основного запроса
        │
        ▼
POST https://izoweliqijum.app.n8n.cloud/webhook/landing-form
        │
        ├─ HTTP 500 → "Не удалось отправить заявку."
        │
        └─ HTTP 200 → скрытие формы и подтверждение заявки
                │
                ▼
        [n8n: Webhook нода]
                │
                ▼
        [n8n: Проверка Turnstile и IF Антиспам]
          body.website == ""?
          ✗ → тихо завершить (спам)
          ✓ → продолжить
                │
                ▼
        [n8n: Set — форматировать telegramText]
                │
                ▼
        [n8n: Telegram — sendMessage]
          → уведомление в чат 5761230330
                │
                ▼
        [n8n: Email — emailSend] (если включена)
          → письмо на daniil@smetika.pro
```

---

## Honeypot (антиспам)

Поле `<input name="website" class="sr">` — скрытое от пользователей. Боты заполняют его; n8n проверяет в IF-ноде. Если `website != ""` — запрос тихо игнорируется.

---

## Поля в n8n из `$json.body`

| Поле | Обязательное | Описание |
|------|-------------|---------|
| `name` | да | Имя пользователя |
| `contact` | да | Номер телефона |
| `cf-turnstile-response` | да | Токен Turnstile |
| `website` | нет | Honeypot (должно быть пустым) |
| `pdf_name` | нет | Имя прикреплённого файла |

---

## История архитектурного решения

До: форма → Express `/api/leads` → PostgreSQL → Telegram  
После: форма → n8n webhook → Telegram + Email

Причина перехода: упростить инфраструктуру, убрать необходимость в работающем Express-бэкенде для базового сбора лидов.

---

## Связанные страницы

- [[concepts/pdf-flow]] — отдельный путь PDF файла
- [[entities/landing-page]] — JS-логика отправки
- [[entities/n8n-workflows]] — воркфлоу на стороне n8n
