# Lighthouse Accessibility report

Здесь должны храниться настоящие отчёты Lighthouse, созданные в Chrome после проверки проекта.

## Как сформировать отчёты

1. Запустите локальный сервер в корне проекта: `python -m http.server 8000`.
2. Откройте `http://localhost:8000/index.html` в Google Chrome.
3. Откройте DevTools (`F12`) и вкладку **Lighthouse**.
4. Выберите категорию **Accessibility** и запустите аудит.
5. Сохраните отчёт или скриншот в эту папку под именем `index-accessibility.html` или `index-accessibility.png`.
6. Повторите проверку для `http://localhost:8000/catalog.html` и `http://localhost:8000/order.html`, сохраните `catalog-accessibility.html` и `order-accessibility.html` (или PNG-скриншоты).
7. Изучите найденные проблемы, внесите исправления и запустите проверки повторно.

**Важно:** этот файл является инструкцией, а не отчётом Lighthouse. Не сдавайте папку без фактически сформированных результатов проверки минимум трёх страниц.
