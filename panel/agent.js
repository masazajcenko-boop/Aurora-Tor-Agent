"use strict";
const params = new URLSearchParams(location.search);
const targetTabId = Number(params.get("targetTabId"));
const $ = (id) => document.getElementById(id);
const stateEl = $("runtime-state");
const observeButton = $("observe-button");
const pageOutput = $("page-output");
let currentTab = null;

function setState(message) { stateEl.textContent = message; }
function addMessage(text, role) {
  const item = document.createElement("div");
  item.className = "message " + role;
  item.textContent = text;
  $("messages").append(item);
  item.scrollIntoView({ block: "end" });
}

async function loadTargetTab() {
  if (!Number.isInteger(targetTabId) || targetTabId <= 0) {
    $("tab-title").textContent = "Не удалось определить вкладку";
    $("tab-url").textContent = "Закрой окно агента и открой его кнопкой на нужной странице.";
    observeButton.disabled = true;
    return;
  }
  try {
    currentTab = await browser.tabs.get(targetTabId);
    if (!/^https?:/i.test(currentTab.url || "")) throw new Error("Поддерживаются только обычные страницы HTTP и HTTPS.");
    $("tab-title").textContent = currentTab.title || "Без заголовка";
    $("tab-url").textContent = currentTab.url;
    observeButton.disabled = false;
  } catch (error) {
    $("tab-title").textContent = "Вкладка недоступна";
    $("tab-url").textContent = error.message;
    observeButton.disabled = true;
  }
}

function observePage() {
  const clean = (value, max = 240) => String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
  const visible = (element) => {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return style.display !== "none" && style.visibility !== "hidden" &&
      Number(style.opacity) !== 0 && rect.width > 0 && rect.height > 0;
  };
  const interactive = [];
  const selector = "a[href],button,input,textarea,select,[role=button],[role=link],[tabindex]";
  const roots = [document];
  const seenRoots = new Set();
  while (roots.length && interactive.length < 80) {
    const root = roots.shift();
    if (seenRoots.has(root)) continue;
    seenRoots.add(root);
    for (const element of root.querySelectorAll(selector)) {
      if (!visible(element)) continue;
      if (element.matches("input,textarea,select") || element.isContentEditable) {
        const type = clean(element.getAttribute("type"), 20).toLowerCase();
        interactive.push({
          tag: element.tagName.toLowerCase(),
          type: type === "password" ? "password field" : "form control",
          label: clean(element.getAttribute("aria-label") || element.getAttribute("placeholder") ||
            element.getAttribute("name") || element.labels?.[0]?.innerText || "без подписи")
        });
      } else {
        interactive.push({
          tag: element.tagName.toLowerCase(),
          label: clean(element.getAttribute("aria-label") || element.innerText ||
            element.getAttribute("title") || element.getAttribute("href"))
        });
      }
      if (element.shadowRoot) roots.push(element.shadowRoot);
      if (interactive.length >= 80) break;
    }
  }
  return {
    url: location.href,
    title: clean(document.title, 200),
    language: document.documentElement.lang || "",
    interactive,
    text: clean(document.body?.innerText || "", 7000)
  };
}

observeButton.addEventListener("click", async () => {
  if (!currentTab?.id) return;
  observeButton.disabled = true;
  setState("Читаю страницу…");
  pageOutput.textContent = "Получаю разрешённый снимок страницы…";
  try {
    const results = await browser.scripting.executeScript({
      target: { tabId: currentTab.id },
      func: observePage
    });
    const snapshot = results?.[0]?.result;
    if (!snapshot) throw new Error("Страница не вернула данные.");
    pageOutput.textContent = [
      "ЗАГОЛОВОК: " + snapshot.title,
      "URL: " + snapshot.url,
      "ЯЗЫК: " + (snapshot.language || "не указан"),
      "",
      "ИНТЕРАКТИВНЫЕ ЭЛЕМЕНТЫ:",
      ...snapshot.interactive.map((item, index) => (index + 1) + ". [" + item.tag + "] " + item.label),
      "",
      "ТЕКСТ СТРАНИЦЫ:",
      snapshot.text || "(видимый текст не найден)"
    ].join("\n");
    setState("Страница изучена");
  } catch (error) {
    pageOutput.textContent = "Не удалось прочитать страницу: " + error.message +
      "\n\nНекоторые встроенные страницы браузера и ограничения Tor/Firefox не допускают внедрение скриптов.";
    setState("Нет доступа");
  } finally {
    observeButton.disabled = false;
  }
});

$("chat-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("user-input");
  const message = input.value.trim();
  if (!message) return;
  addMessage(message, "user");
  addMessage("Интерфейс диалога готов, но модель и цикл выполнения задач ещё не подключены. Следующий этап: безопасный реестр инструментов и адаптеры моделей.", "assistant");
  input.value = "";
});
void loadTargetTab();
