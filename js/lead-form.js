(() => {
  const form = document.querySelector("[data-lead-form]");
  const phone = form.elements.contact;
  const file = form.elements.pdf;
  const label = form.querySelector("[data-file-label]");
  const filePrompt = label.textContent;
  const submit = form.querySelector("[type=submit]");
  const initial = submit.textContent;
  const status = form.querySelector("[data-form-status]");
  const success = document.querySelector("[data-cta-success]");
  const detail = success.querySelector("[data-cta-success-text]");
  const endpoint = "https://izoweliqijum.app.n8n.cloud/webhook/landing-form";
  const preview = window.smetikaPreview;
  if (preview) {
    document.querySelector("[data-preview]").hidden = false;
    submit.textContent = "Проверить отправку локально";
  } else {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true;
    document.head.append(script);
  }

  function validate() {
    const valid = /^\d{10,15}$/.test(phone.value.trim().replace(/[\s\-()+]/g, ""));
    phone.setAttribute("aria-invalid", !valid);
    form.querySelector("[data-contact-error]").hidden = valid;
    return valid;
  }
  phone.onblur = () => {
    if (phone.value) validate();
  };
  phone.oninput = () => {
    if (phone.getAttribute("aria-invalid") === "true") validate();
  };
  file.onchange = () => {
    label.textContent = file.files[0]?.name || filePrompt;
  };
  function message(text, error = false) {
    status.hidden = false;
    status.classList.toggle("error", error);
    status.textContent = text;
  }
  async function post(url, body) {
    if (preview) return new Promise((resolve) => setTimeout(resolve, 650));
    const response = await fetch(url, { method: "POST", body });
    if (!response.ok) throw new Error("Ошибка отправки");
  }
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!validate()) return phone.focus();
    const data = new FormData(form);
    if (!preview && !data.get("cf-turnstile-response")) {
      message("Проверка безопасности ещё не завершена. Подождите секунду.", true);
      return;
    }
    const pdf = file.files[0];
    data.delete("pdf");
    if (pdf?.size) data.append("pdf_name", pdf.name);
    submit.disabled = true;
    submit.textContent = "Отправляем…";
    message("Отправляем заявку…");
    try {
      await post(endpoint, data);
    } catch {
      message("Не удалось отправить заявку. Попробуйте ещё раз чуть позже.", true);
      submit.disabled = false;
      submit.textContent = initial;
      window.turnstile?.reset();
      return;
    }
    form.hidden = true;
    success.hidden = false;
    if (preview) {
      success.querySelector("h3").textContent = "Проверка пройдена";
      detail.textContent = "Это локальный просмотр. Заявка не отправлялась.";
    }
    success.focus();
    if (!pdf?.size) return;

    detail.textContent = "Загружаем файл…";
    const documentData = new FormData();
    documentData.append("name", data.get("name"));
    documentData.append("contact", data.get("contact"));
    documentData.append("pdf", pdf);
    try {
      await post(endpoint + "-pdf", documentData);
      detail.textContent = preview
        ? "PDF выбран. Данные и файл остались в браузере."
        : "Заявка и файл успешно отправлены. Мы свяжемся с вами!";
    } catch {
      detail.textContent = "Заявка отправлена. Файл не загрузился — пришлите его нам напрямую в Telegram.";
    }
  };
})();
