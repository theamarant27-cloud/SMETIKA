(() => {
  const form = document.querySelector("[data-lead-form]");
  // The unnamed checkbox gates both requests without changing the n8n payload.
  const consent = form.querySelector("#personal-consent");
  const consentError = form.querySelector("#consent-error");
  consent.addEventListener("change", () => {
    if (consent.checked) {
      consent.removeAttribute("aria-invalid");
      consent.removeAttribute("aria-describedby");
      consentError.hidden = true;
    }
  });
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
  }
  const verification = form.querySelector("[data-verification]");
  const verificationError = "Проверка не пройдена. Повторите отправку или напишите нам в Telegram.";
  const deliveryError = "Не удалось подтвердить отправку. Повторите попытку или напишите нам в Telegram.";
  let widgetId;

  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      function fail() {
        clearTimeout(timer);
        script.remove();
        reject(new Error(verificationError));
      }
      const timer = setTimeout(fail, 15000);
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.onerror = fail;
      script.onload = () => {
        clearTimeout(timer);
        if (window.turnstile) resolve(window.turnstile);
        else fail();
      };
      document.head.append(script);
    });
  }

  function clearWidget() {
    if (widgetId != null) window.turnstile.remove(widgetId);
    widgetId = null;
    verification.hidden = true;
  }

  // Render on submit so time spent reading the page never ages a verification token.
  async function verify() {
    const api = await loadTurnstile();
    verification.hidden = false;
    try {
      return await new Promise((resolve, reject) => {
        const fail = () => {
          clearTimeout(timer);
          reject(new Error(verificationError));
          return true;
        };
        const timer = setTimeout(fail, 120000);
        widgetId = api.render(verification, {
          sitekey: verification.dataset.sitekey,
          theme: "light",
          size: verification.clientWidth < 300 ? "compact" : "flexible",
          "response-field": false,
          retry: "never",
          callback(token) {
            clearTimeout(timer);
            if (token) resolve(token);
            else fail();
          },
          "error-callback": fail,
          "expired-callback": fail,
          "timeout-callback": fail,
        });
      });
    } finally {
      clearWidget();
    }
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
  async function post(url, body, timeout) {
    if (preview) {
      await new Promise((resolve) => setTimeout(resolve, 650));
      return { ok: true };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { method: "POST", body, signal: controller.signal });
      const receipt = await response.json();
      if (response.ok && receipt?.ok === true) return receipt;
      if (response.status === 422 && receipt?.reason === "verification_failed") return receipt;
      throw new Error(deliveryError);
    } finally {
      clearTimeout(timer);
    }
  }

  async function sendLead(data) {
    // Retry only an explicit pre-delivery rejection, never an ambiguous network error.
    for (let attempt = 0; attempt < 2; attempt++) {
      if (!preview) {
        message(attempt ? "Обновляем проверку…" : "Проверяем отправку…");
        data.set("cf-turnstile-response", await verify());
      }
      message("Отправляем заявку…");
      const receipt = await post(endpoint, data, 60000);
      if (receipt.ok === true) return;
    }
    throw new Error(verificationError);
  }

  form.onsubmit = async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!consent.checked) {
      consent.setAttribute("aria-invalid", "true");
      consent.setAttribute("aria-describedby", consentError.id);
      consentError.hidden = false;
      consent.focus();
      return;
    }
    if (!form.reportValidity()) return;
    if (!validate()) return phone.focus();
    const data = new FormData(form);
    const pdf = file.files[0];
    data.delete("pdf");
    if (pdf?.size) data.append("pdf_name", pdf.name);
    submit.disabled = file.disabled = consent.disabled = true;
    phone.readOnly = form.elements.name.readOnly = true;
    submit.textContent = "Отправляем…";
    try {
      await sendLead(data);
    } catch (error) {
      message(error.message === verificationError ? verificationError : deliveryError, true);
      submit.disabled = file.disabled = consent.disabled = false;
      phone.readOnly = form.elements.name.readOnly = false;
      submit.textContent = initial;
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
      const receipt = await post(endpoint + "-pdf", documentData, 180000);
      if (receipt.ok !== true) throw new Error(deliveryError);
      detail.textContent = preview
        ? "PDF выбран. Данные и файл остались в браузере."
        : "Заявка и файл успешно отправлены. Мы свяжемся с вами!";
    } catch {
      detail.textContent = "Заявка отправлена. Не удалось подтвердить загрузку файла — пришлите его нам напрямую в Telegram.";
    }
  };
  // Prioritize the inline consent message even when other fields are empty.
  // Native constraints still apply via reportValidity and if JS is unavailable.
  form.noValidate = true;
})();
