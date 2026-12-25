# Aurora Tor Agent

Это порт исходного Chrome Crawler Agent Edition из репозитория `masazajcenko-boop/Agent`, ветка `feature/chrome-crawler-floating-window`.

## Перенесённые исходники

В эту ветку скопированы интерфейс и логика исходного агента: плавающее окно, LLM-конфигурация и переключение моделей, агентный цикл, DOM-инструменты, извлечение карточек/товаров, вложения, история и заметки, A-RAG bridge, визуальные эффекты, tour, обновления, Core Skills и полный набор SKRIPT-модулей.

## Firefox-адаптация

- Manifest V3 с Firefox background scripts.
- Окно агента открывается кнопкой расширения или Ctrl+Shift+Y.
- API панели переведены на Promise-based `browser.*`.
- Chrome DevTools Protocol заменяется адаптером `panel/browser-compat.js`: часть ввода, скриншоты и Runtime-вызовы реализованы через `browser.scripting.executeScript`.
- SKRIPT binding relay проходит через `page/bridge.js` и сообщения WebExtension.
- Chrome-only `sidePanel`, `debugger` и `declarativeNetRequest` не запрашиваются.
- Автоматическая запись обновлений в папку расширения отключена; доступен ручной ZIP.

## Важные ограничения

Это перенос исходного проекта, но не доказанная побитовая или функциональная эквивалентность Chrome. Firefox не предоставляет Chrome Debugger API. Синтетические события не являются trusted user input, поэтому некоторые сайты могут их игнорировать. Вызовы динамического Runtime-кода и SKRIPT требуют отдельной проверки на CSP и конкретных страницах. Полный набор сценариев ещё не прогнан в Firefox или Tor Browser.

Tor Browser построен на Firefox, но совместимость с обычным Firefox не доказывает совместимость с Tor. Не используй расширение в чувствительных Tor-сессиях.

## Установка для тестирования

1. Скачай ZIP этой ветки и распакуй его.
2. В Tor Browser открой `about:debugging#/runtime/this-firefox`.
3. Выбери **This Firefox** → **Load Temporary Add-on…**.
4. Укажи `manifest.json` в корне распакованной папки.
5. Открой обычную HTTP/HTTPS-страницу и нажми значок Aurora.

Временное дополнение нужно загружать заново после перезапуска браузера.

## Источники

- Исходный Chrome Crawler: https://github.com/masazajcenko-boop/Agent/tree/feature/chrome-crawler-floating-window
- Порт Aurora: https://github.com/masazajcenko-boop/Aurora-Tor-Agent/tree/feature/tor-agent-core
- Firefox background scripts: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/background
- Chrome API incompatibilities: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Chrome_incompatibilities


## Download

https://github.com/masazajcenko-boop/Aurora-Tor-Agent/archive/refs/heads/feature/tor-agent-core.zip
