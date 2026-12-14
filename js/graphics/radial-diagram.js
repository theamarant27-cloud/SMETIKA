const groups = [
  ["Исходные данные", ["PDF", "Вектор", "Скан", "А0 / А1", "Этажи", "План"]],
  ["Геометрия", ["Контуры", "Площади", "Помещения", "Экспликация", "Номера", "Периметр"]],
  [
    "Материалы и работы",
    ["Потолки", "Стены", "Перегородки", "Полы", "Двери", "Фасады", "Кровля", "Подготовка"],
  ],
  ["Результаты", ["Объёмы", "Смета", "Excel", "Задачи", "Расценки", "КС-2 / КС-3"]],
];
const descriptions = [
  [
    "Загрузите архитектурный чертёж в браузере или Telegram.",
    "Подходит экспорт из AutoCAD, Revit или ArchiCAD.",
    "Для распознавания нужен скан высокого разрешения.",
    "Поддерживаются крупноформатные листы и меньшие форматы.",
    "В одном PDF можно передать несколько этажей.",
    "План задаёт геометрию объекта.",
  ],
  [
    "Границы помещений определяют участки расчёта.",
    "Сверьте площади по распознанным таблицам.",
    "Расчёт разбит по помещениям каждого этажа.",
    "Система извлекает номера, названия и площади помещений.",
    "Номера связывают позиции сметы с помещениями.",
    "Длина границ нужна для расчёта примыканий.",
  ],
  [
    "Раскладка панелей и подсчёт комплектующих.",
    "Площади стен и отделочные материалы.",
    "Объёмы для внутренних перегородок.",
    "Чистовое покрытие и подготовка основания.",
    "Учёт дверей по проекту.",
    "Наружная отделка по чертежам.",
    "Расчёт материалов кровли.",
    "Стяжка, штукатурка и грунтовка вынесены на отдельный лист.",
  ],
  [
    "Количество материалов по видам работ.",
    "Итоговый документ для передачи в закупки.",
    "Таблицы с разбивкой по помещениям и этажам.",
    "Создайте задачи по результатам расчёта.",
    "Используйте свой прайс-лист CSV или XLSX.",
    "Сформируйте акты по завершённым задачам.",
  ],
];
export function initMap() {
  const root = document.querySelector("#map");
  const tabs = root.querySelector(".map-tabs");
  const plot = root.querySelector(".plot");
  const svg = plot.querySelector("svg");
  const media = matchMedia("(max-width:767px)");
  let active = 2;
  function draw(group, selected = 0) {
    active = group;
    [...tabs.children].forEach((button, i) => button.setAttribute("aria-pressed", i === active));
    const nodes = groups.flatMap(([, items], i) => items.map((name, j) => ({ name, i, j })));
    const visible = media.matches ? nodes.filter((n) => n.i === active) : nodes;
    svg.replaceChildren();
    plot.querySelectorAll("button").forEach((b) => b.remove());
    for (let k = 0; k < visible.length; k++) {
      const { name, i, j } = visible[k];
      const a = (2 * Math.PI * k) / visible.length - Math.PI / 2;
      const r = media.matches ? 0.36 : k % 2 ? 0.458 : 0.318;
      const x = 0.5 + Math.cos(a) * r,
        y = 0.5 + Math.sin(a) * r;
      const line = document.createElementNS(svg.namespaceURI, "line");
      for (const [key, v] of Object.entries({ x1: 500, y1: 300, x2: x * 1000, y2: y * 600 }))
        line.setAttribute(key, v);
      if (i === group) line.classList.add("on");
      svg.append(line);
      const button = document.createElement("button");
      button.textContent = name;
      button.style.left = x * 100 + "%";
      button.style.top = y * 100 + "%";
      button.setAttribute("aria-pressed", i === group && j === selected);
      button.onclick = () => {
        draw(i, j);
        plot.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
      };
      plot.append(button);
    }
    root.querySelector(".readout").textContent =
      groups[group][1][selected] + " / " + descriptions[group][selected];
  }
  groups.forEach(([group], i) => {
    const b = document.createElement("button");
    b.textContent = group;
    b.onclick = () => draw(i);
    tabs.append(b);
  });
  media.onchange = () => draw(active);
  draw(active);
  root.hidden = false;
}
