// Manage page: list, add, edit and delete products through the API (like Lab 10).
// GET /api/products?category=&search=   POST /api/products   PUT/DELETE /api/products/:id
(function () {
  'use strict';

  // Authorization guard: only admins can access the Manage page.
  var currentUser = (typeof Store !== 'undefined') ? Store.getCurrentUser() : null;
  if (!currentUser || currentUser.role !== 'admin') {
    window.location.replace('../index.html');
    return;
  }

  var API = (window.FITLY_API_BASE || 'http://localhost:5000') + '/api/products';
  function $(id) { return document.getElementById(id); }

  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function money(n) { return 'EGP ' + Number(n || 0).toLocaleString('en-EG'); }

  var el = {
    rows: $('productRows'), count: $('productCount'), empty: $('manageEmpty'),
    search: $('searchInput'), category: $('categoryFilter'), message: $('manageMessage'),
    dialog: $('productDialog'), form: $('productForm'), title: $('formTitle'),
    saveBtn: $('saveBtn'), formError: $('formError'), stockGrid: $('stockGrid'),
    deleteDialog: $('deleteDialog'), deleteText: $('deleteText'), deleteConfirm: $('deleteConfirm')
  };

  var products = [];        // what the table shows (after filters)
  var editingId = null;     // null = adding (POST). A productId = editing (PUT).
  var deletingId = null;
  var messageTimer = null;
  var searchTimer = null;

  // ----- API helper: throws an Error with the server's message -----
  async function request(method, url, body) {
    var response;
    try {
      response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': String(currentUser.id)
        },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (e) {
      throw new Error('Could not reach the server. Is the backend running?');
    }
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(data.error || 'Request failed (' + response.status + ').');
    return data;
  }

  function showMessage(text) {
    el.message.textContent = text;
    el.message.hidden = false;
    clearTimeout(messageTimer);
    messageTimer = setTimeout(function () { el.message.hidden = true; }, 4000);
  }

  // ----- list -----
  function stockChips(p) {
    var sizes = Array.isArray(p.sizes) ? p.sizes : [];
    if (!sizes.length) return '<span class="is-out">No sizes</span>';
    return sizes.map(function (s) {
      var qty = p.stockBySize ? p.stockBySize[s] : undefined;
      var out = qty === 0;
      return '<span' + (out ? ' class="is-out"' : '') + '>' + esc(s) + (qty === undefined ? '' : ': ' + esc(qty)) + '</span>';
    }).join('');
  }

  function renderRows() {
    el.count.textContent = '(' + products.length + ')';
    el.empty.hidden = products.length > 0;
    el.rows.innerHTML = products.map(function (p) {
      return '<tr>' +
        '<td><div class="product-cell">' +
          '<img src="' + esc(p.image) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' +
          '<span><strong>' + esc(p.name) + '</strong><small>' + esc(p.productId) + '</small></span>' +
        '</div></td>' +
        '<td data-label="Category">' + esc(p.category) + '</td>' +
        '<td class="price-cell" data-label="Price">' + money(p.price) + '</td>' +
        '<td data-label="Stock"><div class="stock-chips">' + stockChips(p) + '</div></td>' +
        '<td><div class="row-actions">' +
          '<button type="button" class="btn btn-ghost" data-edit="' + esc(p.productId) + '">Edit</button>' +
          '<button type="button" class="btn btn-solid" data-delete="' + esc(p.productId) + '">Delete</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  async function loadProducts() {
    var params = new URLSearchParams();
    if (el.category.value) params.set('category', el.category.value);
    if (el.search.value.trim()) params.set('search', el.search.value.trim());
    var query = params.toString();
    try {
      products = await request('GET', API + (query ? '?' + query : ''));
      renderRows();
    } catch (err) {
      products = [];
      renderRows();
      el.empty.textContent = err.message;
      el.empty.hidden = false;
    }
  }

  // Categories come from the full list so the filter never loses an option.
  async function loadCategories() {
    try {
      var all = await request('GET', API);
      var names = [];
      all.forEach(function (p) { if (names.indexOf(p.category) === -1) names.push(p.category); });
      names.sort();
      var selected = el.category.value;
      el.category.innerHTML = '<option value="">All categories</option>' +
        names.map(function (n) { return '<option value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('');
      el.category.value = names.indexOf(selected) === -1 ? '' : selected;
      renderCategoryOptions();
      $('categoryList').innerHTML = names.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('');
    } catch (err) { /* the table already shows the error */ }
  }

  function renderCategoryOptions() {
    var menu = $('categoryMenu');
    var selected = el.category.value;
    menu.innerHTML = Array.prototype.map.call(el.category.options, function (option) {
      return '<button type="button" role="option" aria-selected="' +
        String(option.value === selected) + '" tabindex="-1" data-category-value="' +
        esc(option.value) + '">' + esc(option.textContent) + '</button>';
    }).join('');
    $('categoryCurrent').textContent =
      el.category.options[el.category.selectedIndex].textContent;
  }

  function closeCategoryMenu(restoreFocus) {
    $('categoryMenu').hidden = true;
    $('categoryTrigger').setAttribute('aria-expanded', 'false');
    if (restoreFocus) $('categoryTrigger').focus();
  }

  function openCategoryMenu() {
    var menu = $('categoryMenu');
    menu.hidden = false;
    $('categoryTrigger').setAttribute('aria-expanded', 'true');
    var selected = menu.querySelector('[aria-selected="true"]');
    if (selected) selected.focus();
  }

  function chooseCategory(button) {
    el.category.value = button.dataset.categoryValue;
    renderCategoryOptions();
    closeCategoryMenu(true);
    loadProducts();
  }

  $('categoryTrigger').addEventListener('click', function () {
    if ($('categoryMenu').hidden) openCategoryMenu();
    else closeCategoryMenu(false);
  });

  $('categoryMenu').addEventListener('click', function (event) {
    var option = event.target.closest('[data-category-value]');
    if (option) chooseCategory(option);
  });

  $('categorySelect').addEventListener('keydown', function (event) {
    var menu = $('categoryMenu');
    var options = Array.prototype.slice.call(menu.querySelectorAll('[role="option"]'));
    var index = options.indexOf(document.activeElement);
    if (event.key === 'Escape' && !menu.hidden) {
      event.preventDefault();
      closeCategoryMenu(true);
      return;
    }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && menu.hidden) {
      event.preventDefault();
      openCategoryMenu();
      return;
    }
    if (index < 0) return;
    var next = index;
    if (event.key === 'ArrowDown') next = (index + 1) % options.length;
    else if (event.key === 'ArrowUp') next = (index - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else return;
    event.preventDefault();
    options[next].focus();
  });

  $('categorySelect').addEventListener('focusout', function (event) {
    if (!$('categorySelect').contains(event.relatedTarget)) closeCategoryMenu(false);
  });

  document.addEventListener('click', function (event) {
    if (!$('categorySelect').contains(event.target)) closeCategoryMenu(false);
  });

  // ----- form -----
  function csv(value) {
    return String(value || '').split(',').map(function (v) { return v.trim(); })
      .filter(function (v, i, a) { return v && a.indexOf(v) === i; });
  }

  function renderStockInputs(existing) {
    var sizes = csv($('f-sizes').value);
    var current = existing || readStockInputs();
    if (!sizes.length) {
      el.stockGrid.innerHTML = '<p class="mf-hint">Add sizes above to set their stock.</p>';
      return;
    }
    el.stockGrid.innerHTML = sizes.map(function (s, i) {
      var value = current[s] !== undefined ? current[s] : 10;
      return '<label for="stock-' + i + '">' + esc(s) +
        '<input type="number" id="stock-' + i + '" data-size="' + esc(s) + '" min="0" step="1" value="' + esc(value) + '"></label>';
    }).join('');
  }

  function readStockInputs() {
    var result = {};
    Array.prototype.forEach.call(el.stockGrid.querySelectorAll('input[data-size]'), function (input) {
      result[input.dataset.size] = input.value === '' ? 0 : Number(input.value);
    });
    return result;
  }

  function fillForm(p) {
    $('f-productId').value = p ? p.productId : '';
    $('f-productId').disabled = !!p;
    $('f-name').value = p ? p.name : '';
    $('f-category').value = p ? p.category : '';
    $('f-price').value = p ? p.price : '';
    $('f-rating').value = p ? p.rating : '';
    $('f-fit').value = p ? p.fit : 'Regular';
    $('f-image').value = p ? p.image : '';
    $('f-imageAlt').value = p ? p.imageAlt : '';
    $('f-description').value = p ? p.description : '';
    $('f-sizes').value = p ? (p.sizes || []).join(', ') : '';
    $('f-interests').value = p ? (p.interests || []).join(', ') : '';
    $('f-label').value = p ? p.label : '';
    $('f-landingTag').value = p ? p.landingTag : '';
    renderStockInputs(p ? (p.stockBySize || {}) : {});
  }

  function openForm(product) {
    editingId = product ? product.productId : null;
    el.title.textContent = product ? 'Edit ' + product.name : 'Add Product';
    el.saveBtn.textContent = product ? 'Save Changes' : 'Add Product';
    el.formError.textContent = '';
    fillForm(product);
    el.dialog.showModal();
    (product ? $('f-name') : $('f-productId')).focus();
  }

  function closeForm() { el.dialog.close(); }

  function readForm() {
    var sizes = csv($('f-sizes').value);
    var stock = readStockInputs();
    var stockBySize = {};
    sizes.forEach(function (s) { stockBySize[s] = stock[s] !== undefined ? stock[s] : 0; });
    var data = {
      name: $('f-name').value.trim(),
      category: $('f-category').value.trim(),
      price: $('f-price').value === '' ? NaN : Number($('f-price').value),
      rating: $('f-rating').value === '' ? NaN : Number($('f-rating').value),
      image: $('f-image').value.trim(),
      imageAlt: $('f-imageAlt').value.trim(),
      description: $('f-description').value.trim(),
      interests: csv($('f-interests').value),
      sizes: sizes,
      stockBySize: stockBySize,
      fit: $('f-fit').value,
      label: $('f-label').value.trim(),
      landingTag: $('f-landingTag').value.trim()
    };
    if (!editingId) data.productId = $('f-productId').value.trim().toLowerCase();
    return data;
  }

  function validate(data) {
    if (!editingId) {
      if (!data.productId) return 'Enter a product ID.';
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.productId)) return 'The product ID can only use lowercase letters, numbers and dashes.';
    }
    if (!data.name) return 'Enter the product name.';
    if (!data.category) return 'Enter a category.';
    if (isNaN(data.price) || data.price < 0) return 'Enter a price of 0 or more.';
    if (isNaN(data.rating) || data.rating < 0 || data.rating > 5) return 'The rating must be between 0 and 5.';
    if (!data.image) return 'Enter an image path or URL.';
    if (!data.description) return 'Enter a description.';
    if (!data.sizes.length) return 'Add at least one size (use "One size" for accessories).';
    for (var s in data.stockBySize) {
      if (!Number.isInteger(data.stockBySize[s]) || data.stockBySize[s] < 0) return 'Stock must be a whole number of 0 or more.';
    }
    return '';
  }

  el.form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var data = readForm();
    var problem = validate(data);
    if (problem) { el.formError.textContent = problem; return; }

    el.saveBtn.disabled = true;
    el.formError.textContent = '';
    try {
      var saved;
      if (editingId) {
        saved = await request('PUT', API + '/' + encodeURIComponent(editingId), data);
      } else {
        saved = await request('POST', API, data);
      }
      closeForm();
      showMessage((editingId ? 'Saved changes to ' : 'Added ') + saved.name + '.');
      await Promise.all([loadProducts(), loadCategories()]);
    } catch (err) {
      el.formError.textContent = err.message;
    } finally {
      el.saveBtn.disabled = false;
    }
  });

  // ----- delete -----
  el.deleteConfirm.addEventListener('click', async function () {
    if (!deletingId) return;
    el.deleteConfirm.disabled = true;
    try {
      await request('DELETE', API + '/' + encodeURIComponent(deletingId));
      var gone = products.filter(function (p) { return p.productId === deletingId; })[0];
      el.deleteDialog.close();
      showMessage('Deleted ' + (gone ? gone.name : 'the product') + '.');
      await Promise.all([loadProducts(), loadCategories()]);
    } catch (err) {
      el.deleteDialog.close();
      showMessage(err.message);
    } finally {
      deletingId = null;
      el.deleteConfirm.disabled = false;
    }
  });

  // ----- events -----
  $('newProductBtn').addEventListener('click', function () { openForm(null); });
  $('closeDialog').addEventListener('click', closeForm);
  $('cancelBtn').addEventListener('click', closeForm);
  $('deleteCancel').addEventListener('click', function () { el.deleteDialog.close(); });
  $('f-sizes').addEventListener('input', function () { renderStockInputs(); });

  el.rows.addEventListener('click', function (e) {
    var editBtn = e.target.closest('[data-edit]');
    if (editBtn) {
      var product = products.filter(function (p) { return p.productId === editBtn.dataset.edit; })[0];
      if (product) openForm(product);
      return;
    }
    var delBtn = e.target.closest('[data-delete]');
    if (delBtn) {
      var target = products.filter(function (p) { return p.productId === delBtn.dataset.delete; })[0];
      deletingId = delBtn.dataset.delete;
      el.deleteText.textContent = (target ? target.name : 'This product') + ' will be removed from the shop. This cannot be undone.';
      el.deleteDialog.showModal();
    }
  });

  renderCategoryOptions();
  el.search.addEventListener('input', function () {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadProducts, 250);
  });

  loadCategories();
  loadProducts();
})();