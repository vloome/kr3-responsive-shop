/*
  ShopProject — клиентские сценарии.
  Серверная отправка заявок не реализована: формы только проверяются в браузере.
*/

// Если JavaScript отключён, меню остаётся полностью раскрытым.
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  initOrderDialog();
  initAccessibleForms();
  initCatalogFilters();
  initOrderProductFromUrl();
});


function initMobileNavigation() {
  document.querySelectorAll('.site-nav-toggle').forEach((toggle) => {
    const navId = toggle.getAttribute('aria-controls');
    const nav = navId ? document.getElementById(navId) : null;
    if (!nav) return;

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть навигацию' : 'Открыть навигацию');
      const label = toggle.querySelector('.site-nav-toggle__label');
      if (label) label.textContent = open ? 'Закрыть' : 'Меню';
    };

    toggle.addEventListener('click', () => {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener('click', (event) => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;
      if (!nav.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
    });
  });
}

function initOrderDialog() {
  const dialog = document.getElementById('order-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const closeButton = document.getElementById('close-order-dialog');
  const cancelButton = document.getElementById('cancel-order-dialog');
  const productInput = document.getElementById('selected-product');
  let lastTrigger = null;

  document.querySelectorAll('[data-dialog-open="#order-dialog"]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      if (productInput) productInput.value = trigger.dataset.product || '';
      dialog.showModal();
    });
  });

  const closeDialog = () => {
    if (dialog.open) dialog.close();
  };

  closeButton?.addEventListener('click', closeDialog);
  cancelButton?.addEventListener('click', closeDialog);

  dialog.addEventListener('click', (event) => {
    // Закрываем окно при нажатии на затемнённую область за пределами диалога.
    if (event.target === dialog) closeDialog();
  });

  dialog.addEventListener('close', () => {
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  });
}

function initAccessibleForms() {
  const forms = document.querySelectorAll('[data-validate-form]');
  const globalStatus = document.getElementById('global-form-status');

  forms.forEach((form) => {
    const fields = Array.from(form.querySelectorAll('input, select, textarea'))
      .filter((field) => field.type !== 'hidden');
    const localStatus = form.querySelector('[role="status"]');

    const clearFieldError = (field) => {
      field.removeAttribute('aria-invalid');
      const error = field.id ? document.getElementById(`${field.id}-error`) : null;
      if (error) {
        error.textContent = '';
        error.hidden = true;
      }
    };

    fields.forEach((field) => {
      field.addEventListener('input', () => {
        if (field.checkValidity()) clearFieldError(field);
      });
      field.addEventListener('change', () => {
        if (field.checkValidity()) clearFieldError(field);
      });
    });

    form.addEventListener('reset', () => {
      window.setTimeout(() => fields.forEach(clearFieldError), 0);
      if (localStatus) {
        localStatus.textContent = '';
        localStatus.hidden = true;
      }
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let firstInvalidField = null;

      fields.forEach((field) => {
        if (!field.willValidate) return;
        if (!field.checkValidity()) {
          field.setAttribute('aria-invalid', 'true');
          const error = field.id ? document.getElementById(`${field.id}-error`) : null;
          if (error) {
            error.textContent = field.validationMessage || 'Проверьте это поле.';
            error.hidden = false;
          }
          if (!firstInvalidField) firstInvalidField = field;
        } else {
          clearFieldError(field);
        }
      });

      if (firstInvalidField) {
        if (localStatus) {
          localStatus.textContent = 'Проверьте поля, отмеченные сообщениями об ошибке.';
          localStatus.hidden = false;
        }
        firstInvalidField.focus();
        return;
      }

      fields.forEach(clearFieldError);
      const confirmation = 'Проверка пройдена. Это демонстрационный проект: данные не отправлены на сервер.';
      const dialog = form.closest('dialog');

      if (dialog) {
        if (globalStatus) {
          globalStatus.textContent = confirmation;
          globalStatus.hidden = false;
        }
        form.reset();
        dialog.close();
      } else if (localStatus) {
        // Reset fields first: the reset listener clears any previous status.
        form.reset();
        localStatus.textContent = confirmation;
        localStatus.hidden = false;
      }
    });
  });
}

function initCatalogFilters() {
  const grid = document.getElementById('catalog-grid');
  if (!grid) return;

  const search = document.getElementById('product-search');
  const category = document.getElementById('category-filter');
  const sort = document.getElementById('sort-products');
  const reset = document.getElementById('reset-filters');
  const count = document.getElementById('catalog-count');
  const empty = document.getElementById('catalog-empty');
  const cards = Array.from(grid.querySelectorAll('[data-product-card]'));

  const updateCatalog = () => {
    const query = (search?.value || '').trim().toLocaleLowerCase('ru');
    const selectedCategory = category?.value || 'all';
    const visibleCards = [];

    cards.forEach((card) => {
      const matchesText = (card.dataset.name || '').includes(query);
      const matchesCategory = selectedCategory === 'all' || card.dataset.category === selectedCategory;
      const isVisible = matchesText && matchesCategory;
      card.hidden = !isVisible;
      if (isVisible) visibleCards.push(card);
    });

    const sortMode = sort?.value || 'default';
    visibleCards.sort((a, b) => {
      if (sortMode === 'price-asc') return Number(a.dataset.price) - Number(b.dataset.price);
      if (sortMode === 'price-desc') return Number(b.dataset.price) - Number(a.dataset.price);
      if (sortMode === 'name') return (a.dataset.name || '').localeCompare(b.dataset.name || '', 'ru');
      return cards.indexOf(a) - cards.indexOf(b);
    });
    visibleCards.forEach((card) => grid.append(card));

    if (count) count.textContent = `Найдено товаров: ${visibleCards.length}`;
    if (empty) empty.hidden = visibleCards.length !== 0;
  };

  search?.addEventListener('input', updateCatalog);
  category?.addEventListener('change', updateCatalog);
  sort?.addEventListener('change', updateCatalog);
  reset?.addEventListener('click', () => {
    if (search) search.value = '';
    if (category) category.value = 'all';
    if (sort) sort.value = 'default';
    updateCatalog();
    search?.focus();
  });

  updateCatalog();
}

function initOrderProductFromUrl() {
  const select = document.getElementById('order-product');
  if (!select) return;

  const params = new URLSearchParams(window.location.search);
  const product = params.get('product');
  if (!product) return;

  const matchingOption = Array.from(select.options).find((option) => option.value === product);
  if (matchingOption) select.value = matchingOption.value;
}
