/* Adam Shaaban — static site manager preview.
   Client-side login gate and read-only console. No network calls, no writes. */
(function () {
  'use strict';

  var SESSION_KEY = 'adam-admin-session';
  var USERNAME = 'adam';
  var PASSWORD = 'Adam-Admin-2026!';

  var loginView = document.getElementById('login-view');
  var consoleView = document.getElementById('console-view');
  var loginForm = document.getElementById('login-form');
  var loginError = document.getElementById('login-error');
  var usernameInput = document.getElementById('username');
  var passwordInput = document.getElementById('password');
  var togglePassword = document.getElementById('toggle-password');

  var data = window.ADMIN_DATA || {
    site: { name: 'Adam Shaaban | Century 21 Realtor', domain: 'www.adamtherealtor.com', adminPath: '/admin/', generatedAt: '', listingsUpdatedAt: '' },
    counts: { listings: 0, active: 0, cities: 0, pages: 0, routes: 0 },
    listings: [],
    routes: [],
  };

  var currentView = 'dashboard';
  var main;
  var navButtons = {};
  var listingState = { search: '', city: 'all', selected: null };
  var pagesState = { expanded: new Set(), selected: null, filter: '' };
  var focusPath = null;
  var treeList;

  /* ---------------- helpers ---------------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(name) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    var paths = {
      dashboard: ['M3 3h6v6H3z', 'M11 3h6v4h-6z', 'M11 9h6v8h-6z', 'M3 11h6v6H3z'],
      listings: ['M3 9l7-6 7 6', 'M5 8v9h10V8', 'M8 17v-5h4v5'],
      pages: ['M4 2.5h7l4 4v11H4z', 'M11 2.5v4h4'],
      site: ['M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M2.5 10h15', 'M10 2c2.2 2.2 3.2 5 3.2 8s-1 5.8-3.2 8c-2.2-2.2-3.2-5-3.2-8s1-5.8 3.2-8z'],
      search: ['M8.5 3a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z', 'M12.6 12.6 17 17'],
      chevron: ['M7 4l6 6-6 6'],
      folder: ['M2.5 5.5A1.5 1.5 0 0 1 4 4h3.6l1.4 2H16a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 16 16H4a1.5 1.5 0 0 1-1.5-1.5z'],
      file: ['M5 2.5h6.5L15.5 6v11.5H5z', 'M11.5 2.5V6h4'],
      info: ['M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M10 9v5', 'M10 6.2v.2'],
    };
    (paths[name] || []).forEach(function (d) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', name === 'folder' ? '1.6' : '1.5');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    });
    return svg;
  }

  function formatDate(value) {
    if (!value) return 'Not available';
    var date = new Date(value);
    if (isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  }

  function num(value) {
    return value == null || value === '' ? '—' : String(value);
  }

  function pageHead(title, subtitle) {
    var head = el('div', 'page-head');
    head.appendChild(el('h1', null, title));
    if (subtitle) head.appendChild(el('p', 'page-sub', subtitle));
    return head;
  }

  /* ---------------- login ---------------- */

  function showLogin() {
    consoleView.hidden = true;
    consoleView.textContent = '';
    if (!loginView.isConnected) document.body.insertBefore(loginView, consoleView);
    loginView.hidden = false;
    document.title = 'Site Manager — Adam Shaaban';
    window.setTimeout(function () {
      usernameInput.focus();
    }, 0);
  }

  function showConsole() {
    loginError.hidden = true;
    passwordInput.value = '';
    document.title = 'Dashboard — Adam Shaaban Site Manager';
    if (loginView.isConnected) loginView.remove();
    currentView = 'dashboard';
    buildConsole();
  }

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var ok = usernameInput.value.trim() === USERNAME && passwordInput.value === PASSWORD;
    if (!ok) {
      loginError.hidden = false;
      passwordInput.select();
      return;
    }
    loginError.hidden = true;
    try {
      window.sessionStorage.setItem(SESSION_KEY, 'ok');
    } catch (err) {
      /* private mode: session still works for this page view */
    }
    showConsole();
  });

  togglePassword.addEventListener('click', function () {
    var showing = passwordInput.type === 'text';
    passwordInput.type = showing ? 'password' : 'text';
    togglePassword.textContent = showing ? 'Show' : 'Hide';
    togglePassword.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
    togglePassword.setAttribute('aria-pressed', showing ? 'false' : 'true');
  });

  /* ---------------- console shell ---------------- */

  function buildConsole() {
    consoleView.textContent = '';

    var bar = el('div', 'adminbar');
    bar.appendChild(el('span', 'adminbar-brand', 'Adam Shaaban — Site Manager'));
    bar.appendChild(el('span', 'preview-badge', 'Preview'));
    bar.appendChild(el('span', 'adminbar-spacer'));
    var logout = el('button', null, 'Log Out');
    logout.type = 'button';
    logout.addEventListener('click', function () {
      try {
        window.sessionStorage.removeItem(SESSION_KEY);
      } catch (err) {
        /* ignore */
      }
      showLogin();
    });
    bar.appendChild(logout);

    var layout = el('div', 'layout');
    var sidebar = el('aside', 'sidebar');
    var nav = el('nav', 'nav');
    nav.setAttribute('aria-label', 'Admin sections');

    [
      ['dashboard', 'Dashboard'],
      ['listings', 'Listings'],
      ['pages', 'Pages'],
      ['site', 'Site'],
    ].forEach(function (item) {
      var button = el('button');
      button.type = 'button';
      button.appendChild(icon(item[0]));
      button.appendChild(document.createTextNode(item[1]));
      button.dataset.view = item[0];
      button.addEventListener('click', function () {
        setView(item[0]);
      });
      nav.appendChild(button);
      navButtons[item[0]] = button;
    });

    sidebar.appendChild(nav);
    main = el('main', 'main');
    main.id = 'admin-main';
    layout.appendChild(sidebar);
    layout.appendChild(main);

    var body = el('div', 'console-body');
    body.appendChild(layout);
    consoleView.appendChild(bar);
    consoleView.appendChild(body);
    consoleView.hidden = false;

    setView('dashboard');
  }

  function setView(view) {
    currentView = view;
    Object.keys(navButtons).forEach(function (key) {
      navButtons[key].setAttribute('aria-current', key === view ? 'page' : 'false');
    });
    main.textContent = '';
    if (view === 'dashboard') renderDashboard();
    else if (view === 'listings') renderListings();
    else if (view === 'pages') renderPages();
    else renderSite();
    document.title = view.charAt(0).toUpperCase() + view.slice(1) + ' — Adam Shaaban Site Manager';
  }

  /* ---------------- dashboard ---------------- */

  function renderDashboard() {
    main.appendChild(pageHead('Dashboard', 'A read-only snapshot of the Adam Shaaban site and its current CRMLS inventory.'));

    var stats = el('div', 'stats');
    [
      [data.counts.listings, 'Total listings', 'In the current snapshot'],
      [data.counts.active, 'Active listings', 'Marked active in the snapshot'],
      [data.counts.cities, 'Cities covered', 'Cities with current inventory'],
      [data.counts.pages, 'Pages', 'Site pages, excluding listing details'],
    ].forEach(function (item) {
      var card = el('div', 'stat-card');
      card.appendChild(el('p', 'stat-value', String(item[0])));
      card.appendChild(el('p', 'stat-label', item[1]));
      card.appendChild(el('p', 'stat-note', item[2]));
      stats.appendChild(card);
    });
    main.appendChild(stats);

    var panel = el('section', 'panel');
    var head = el('div', 'panel-head');
    head.appendChild(el('h2', null, 'Data source'));
    head.appendChild(el('p', null, 'The console reads a generated copy of the public listings snapshot.'));
    panel.appendChild(head);

    var body = el('div', 'panel-body');
    var info = el('dl', 'info-grid');
    [
      ['Site', data.site.name],
      ['Domain', data.site.domain],
      ['Build date', formatDate(data.site.generatedAt)],
      ['Listings refreshed', formatDate(data.site.listingsUpdatedAt)],
      ['Total routes', String(data.counts.routes)],
      ['Public listing details', String(data.counts.listings)],
    ].forEach(function (pair) {
      info.appendChild(el('dt', null, pair[0]));
      info.appendChild(el('dd', null, pair[1]));
    });
    body.appendChild(info);
    body.appendChild(el('p', 'site-note', 'Preview only — this dashboard is generated from public site data and does not connect to the MLS, a database or an account system.'));
    panel.appendChild(body);
    main.appendChild(panel);
  }

  /* ---------------- listings ---------------- */

  function renderListings() {
    main.appendChild(pageHead('Listings', 'Read-only view of the current public CRMLS listings. Use the search and city filter to narrow the table.'));

    var toolbar = el('div', 'toolbar');

    var searchField = el('div', 'field grow');
    var searchLabel = el('label', null, 'Search');
    searchLabel.setAttribute('for', 'listing-search');
    var search = document.createElement('input');
    search.id = 'listing-search';
    search.type = 'search';
    search.placeholder = 'Address, city, MLS #, type…';
    search.value = listingState.search;
    searchField.appendChild(searchLabel);
    searchField.appendChild(search);
    toolbar.appendChild(searchField);

    var cityField = el('div', 'field');
    var cityLabel = el('label', null, 'City');
    cityLabel.setAttribute('for', 'listing-city');
    var citySelect = document.createElement('select');
    citySelect.id = 'listing-city';
    var allOption = el('option', null, 'All cities');
    allOption.value = 'all';
    citySelect.appendChild(allOption);
    var cities = Array.from(new Set(data.listings.map(function (listing) { return listing.city; }).filter(Boolean))).sort();
    cities.forEach(function (city) {
      var option = el('option', null, city);
      option.value = city;
      citySelect.appendChild(option);
    });
    citySelect.value = listingState.city;
    cityField.appendChild(cityLabel);
    cityField.appendChild(citySelect);
    toolbar.appendChild(cityField);

    var count = el('p', 'result-count');
    toolbar.appendChild(count);
    main.appendChild(toolbar);

    var scroll = el('div', 'table-scroll');
    var table = el('table', 'listings-table');
    var thead = el('thead');
    var headRow = el('tr');
    ['Address', 'City', 'Price', 'Beds', 'Baths', 'Sqft', 'Status', 'Type'].forEach(function (label) {
      var th = el('th', null, label);
      th.scope = 'col';
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    var tbody = el('tbody');
    table.appendChild(thead);
    table.appendChild(tbody);
    scroll.appendChild(table);
    main.appendChild(scroll);

    var detail = el('div');
    main.appendChild(detail);

    function filtered() {
      var q = listingState.search.trim().toLowerCase();
      return data.listings.filter(function (listing) {
        if (listingState.city !== 'all' && listing.city !== listingState.city) return false;
        if (!q) return true;
        return [listing.address, listing.city, listing.zip, listing.price, listing.status, listing.type, listing.mls]
          .join(' ')
          .toLowerCase()
          .indexOf(q) !== -1;
      });
    }

    function renderDetail() {
      detail.textContent = '';
      var selected = data.listings.find(function (listing) { return listing.slug === listingState.selected; });
      if (!selected) {
        detail.appendChild(el('p', 'empty-detail', 'Select a listing above to view its read-only details.'));
        return;
      }

      var card = el('article', 'detail-card');
      card.appendChild(el('h2', null, selected.address));
      card.appendChild(el('p', 'detail-city', [selected.city, selected.state, selected.zip].filter(Boolean).join(', ') + (selected.mls ? ' · MLS# ' + selected.mls : '')));

      var rows = el('dl', 'detail-rows');
      [
        ['Price', selected.price || '—'],
        ['Status', selected.status || '—'],
        ['Type', selected.type || '—'],
        ['Bedrooms', num(selected.beds)],
        ['Bathrooms', num(selected.baths)],
        ['Square feet', selected.sqft ? selected.sqft + ' sqft' : '—'],
        ['Listing ID', selected.id],
        ['MLS #', selected.mls || '—'],
      ].forEach(function (pair) {
        rows.appendChild(el('dt', null, pair[0]));
        rows.appendChild(el('dd', null, pair[1]));
      });
      card.appendChild(rows);

      var actions = el('div', 'detail-actions');
      var edit = el('button', 'button-secondary', 'Edit listing');
      edit.type = 'button';
      edit.disabled = true;
      var remove = el('button', 'button-danger', 'Delete listing');
      remove.type = 'button';
      remove.disabled = true;
      actions.appendChild(edit);
      actions.appendChild(remove);
      var link = el('a', 'button-link', 'View public listing →');
      link.href = selected.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      actions.appendChild(link);
      card.appendChild(actions);
      card.appendChild(el('p', 'preview-note', 'Preview only — nothing is saved. Edit and delete controls are disabled in this static console.'));

      detail.appendChild(card);
    }

    function update() {
      var rows = filtered();
      tbody.textContent = '';
      if (!rows.length) {
        var empty = el('tr');
        var cell = el('td', 'no-rows', 'No listings match this search and city filter.');
        cell.colSpan = 8;
        empty.appendChild(cell);
        tbody.appendChild(empty);
      } else {
        rows.forEach(function (listing) {
          var row = el('tr');
          row.tabIndex = 0;
          row.dataset.slug = listing.slug;
          row.setAttribute('aria-selected', listingState.selected === listing.slug ? 'true' : 'false');
          row.setAttribute('aria-label', listing.address + ', ' + listing.city + ', ' + listing.price);

          row.appendChild(el('td', 'cell-address', listing.address));
          row.appendChild(el('td', null, listing.city));
          row.appendChild(el('td', 'cell-price', listing.price || '—'));
          row.appendChild(el('td', null, num(listing.beds)));
          row.appendChild(el('td', null, num(listing.baths)));
          row.appendChild(el('td', null, listing.sqft || '—'));
          row.appendChild(el('td', 'cell-muted', listing.status || '—'));
          row.appendChild(el('td', 'cell-muted', listing.type || '—'));

          row.addEventListener('click', function () {
            listingState.selected = listing.slug;
            Array.prototype.forEach.call(tbody.querySelectorAll('tr'), function (tr) {
              tr.setAttribute('aria-selected', tr.dataset.slug === listing.slug ? 'true' : 'false');
            });
            renderDetail();
          });
          row.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              row.click();
            }
          });

          tbody.appendChild(row);
        });
      }

      if (listingState.selected && !rows.some(function (listing) { return listing.slug === listingState.selected; })) {
        listingState.selected = null;
      }
      count.textContent = 'Showing ' + rows.length + ' of ' + data.listings.length + ' listings';
      renderDetail();
    }

    search.addEventListener('input', function () {
      listingState.search = search.value;
      update();
    });
    citySelect.addEventListener('change', function () {
      listingState.city = citySelect.value;
      update();
    });

    update();
  }

  /* ---------------- pages ---------------- */

  function buildRouteTree(routes) {
    var root = { name: 'site', type: 'dir', path: '/', children: [] };
    routes.forEach(function (route) {
      var parts = route.path.split('/').filter(Boolean);
      if (!parts.length) {
        root.children.push({ name: 'index.html', type: 'file', route: route, path: route.path });
        return;
      }
      var current = root;
      var currentPath = '';
      parts.forEach(function (part) {
        currentPath += '/' + part;
        var dir = current.children.find(function (child) { return child.type === 'dir' && child.name === part; });
        if (!dir) {
          dir = { name: part, type: 'dir', path: currentPath + '/', children: [] };
          current.children.push(dir);
        }
        current = dir;
      });
      current.children.push({ name: 'index.html', type: 'file', route: route, path: route.path });
    });

    (function count(node) {
      if (node.type !== 'dir') return 1;
      node.routes = (node.children || []).reduce(function (sum, child) {
        return sum + count(child);
      }, 0);
      return node.routes;
    })(root);

    (function sort(node) {
      if (node.type !== 'dir') return;
      node.children.sort(function (a, b) {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
        return a.name.localeCompare(b.name);
      });
      node.children.forEach(sort);
    })(root);
    return root;
  }

  var routeTree = buildRouteTree(data.routes);

  function renderPages() {
    main.appendChild(pageHead('Pages', data.counts.pages + ' site pages and ' + data.counts.routes + ' total routes, including listing detail pages.'));

    var workspace = el('div', 'pages-workspace');
    var panel = el('section', 'panel tree-panel');
    panel.setAttribute('aria-label', 'Page routes');

    var head = el('div', 'tree-head');
    head.appendChild(el('h2', null, 'Route tree'));
    head.appendChild(el('p', 'tree-sub', 'Read-only route list from the current site build.'));
    var tools = el('div', 'tree-tools');
    var expandAll = el('button', 'text-button', 'Expand all');
    expandAll.type = 'button';
    var collapseAll = el('button', 'text-button', 'Collapse all');
    collapseAll.type = 'button';
    tools.appendChild(expandAll);
    tools.appendChild(collapseAll);
    head.appendChild(tools);

    var filterWrap = el('div', 'filter-wrap');
    var searchIcon = icon('search');
    searchIcon.classList.add('filter-icon');
    filterWrap.appendChild(searchIcon);
    var filter = document.createElement('input');
    filter.type = 'search';
    filter.placeholder = 'Filter routes';
    filter.setAttribute('aria-label', 'Filter page routes by name');
    filterWrap.appendChild(filter);
    head.appendChild(filterWrap);
    panel.appendChild(head);

    var treeScroll = el('div', 'tree-scroll');
    treeList = el('ul', 'tree');
    treeList.setAttribute('role', 'tree');
    treeList.setAttribute('aria-label', 'Page route tree');
    treeScroll.appendChild(treeList);
    panel.appendChild(treeScroll);

    var detail = el('section', 'panel detail-panel');
    detail.setAttribute('aria-live', 'polite');
    detail.setAttribute('aria-label', 'Route details');

    workspace.appendChild(panel);
    workspace.appendChild(detail);
    main.appendChild(workspace);

    pagesState.expanded = defaultExpanded();
    pagesState.selected = null;
    pagesState.filter = '';
    filter.value = '';
    renderTree(detail);
    renderPageDetail(detail, null);

    expandAll.addEventListener('click', function () {
      pagesState.expanded = new Set();
      collectDirs(routeTree, pagesState.expanded);
      renderTree(detail);
    });
    collapseAll.addEventListener('click', function () {
      pagesState.expanded = new Set();
      renderTree(detail);
    });
    filter.addEventListener('input', function () {
      pagesState.filter = filter.value.trim().toLowerCase();
      renderTree(detail);
    });
  }

  function defaultExpanded() {
    var set = new Set(['/']);
    (routeTree.children || []).forEach(function (child) {
      if (child.type === 'dir') set.add(child.path);
    });
    return set;
  }

  function collectDirs(node, into) {
    if (node.type !== 'dir') return;
    into.add(node.path);
    (node.children || []).forEach(function (child) {
      collectDirs(child, into);
    });
  }

  function routeMatches(node, filter) {
    if (!filter) return true;
    if (node.type === 'file') {
      return (node.path + ' ' + (node.route.title || '')).toLowerCase().indexOf(filter) !== -1;
    }
    if (node.name.toLowerCase().indexOf(filter) !== -1) return true;
    return (node.children || []).some(function (child) { return routeMatches(child, filter); });
  }

  function renderTree(detail) {
    if (!treeList) return;
    treeList.textContent = '';
    var filter = pagesState.filter;

    if (!routeMatches(routeTree, filter)) {
      treeList.appendChild(el('li', 'empty-row', 'No routes match “' + pagesState.filter + '”.'));
      return;
    }

    renderRouteNode(routeTree, 0, treeList, filter, detail);
    if (focusPath) {
      var row = treeList.querySelector('[data-key="' + cssEscape(focusPath) + '"]');
      focusPath = null;
      if (row) row.focus({ preventScroll: true });
    }
  }

  function renderRouteNode(node, depth, list, filter, detail) {
    var isDir = node.type === 'dir';
    var key = (isDir ? 'dir:' : 'file:') + node.path;
    var item = el('li');
    item.setAttribute('role', 'treeitem');

    var row = el('button', 'tree-row');
    row.type = 'button';
    row.dataset.key = key;
    row.dataset.type = node.type;
    row.dataset.depth = String(depth);
    row.style.paddingLeft = 10 + depth * 16 + 'px';
    row.setAttribute('aria-selected', pagesState.selected === key ? 'true' : 'false');

    if (isDir) {
      var open = filter ? true : pagesState.expanded.has(node.path);
      row.setAttribute('aria-expanded', open ? 'true' : 'false');
      var chevron = icon('chevron');
      chevron.classList.add('chevron');
      row.appendChild(chevron);
      var folder = icon('folder');
      folder.classList.add('row-icon', 'folder');
      row.appendChild(folder);
      row.appendChild(el('span', 'row-name', node.name));
      row.appendChild(el('span', 'row-meta', node.routes + (node.routes === 1 ? ' route' : ' routes')));
    } else {
      row.appendChild(el('span', 'chevron-empty'));
      var file = icon('file');
      file.classList.add('row-icon');
      row.appendChild(file);
      row.appendChild(el('span', 'row-name', node.name));
      row.appendChild(el('span', 'row-meta', node.route.kind));
    }

    row.addEventListener('click', function () {
      pagesState.selected = key;
      if (isDir) {
        if (pagesState.expanded.has(node.path)) pagesState.expanded.delete(node.path);
        else pagesState.expanded.add(node.path);
      }
      focusPath = key;
      renderTree(detail);
      renderPageDetail(detail, node);
    });

    row.addEventListener('keydown', function (event) {
      var rows = Array.prototype.slice.call(treeList.querySelectorAll('.tree-row'));
      var index = rows.indexOf(row);
      if (event.key === 'ArrowDown' && rows[index + 1]) {
        event.preventDefault();
        rows[index + 1].focus();
      } else if (event.key === 'ArrowUp' && rows[index - 1]) {
        event.preventDefault();
        rows[index - 1].focus();
      } else if (event.key === 'ArrowRight' && isDir) {
        event.preventDefault();
        if (!pagesState.expanded.has(node.path)) {
          pagesState.expanded.add(node.path);
          focusPath = key;
          renderTree(detail);
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        if (isDir && pagesState.expanded.has(node.path)) {
          pagesState.expanded.delete(node.path);
          focusPath = key;
          renderTree(detail);
        }
      }
    });

    item.appendChild(row);
    list.appendChild(item);

    if (isDir) {
      var openNow = filter ? true : pagesState.expanded.has(node.path);
      if (openNow) {
        var group = el('ul');
        group.setAttribute('role', 'group');
        (node.children || []).forEach(function (child) {
          if (!routeMatches(child, filter)) return;
          renderRouteNode(child, depth + 1, group, filter, detail);
        });
        item.appendChild(group);
      }
    }
  }

  function renderPageDetail(detail, node) {
    detail.textContent = '';
    if (!node) {
      var empty = el('div', 'empty-state');
      empty.appendChild(icon('pages'));
      empty.appendChild(el('h2', null, 'Select a page route'));
      empty.appendChild(el('p', null, 'The tree lists the public routes generated from the site content. Page copy, images and data values are intentionally not shown in this preview.'));
      detail.appendChild(empty);
      return;
    }

    var isDir = node.type === 'dir';
    detail.appendChild(el('p', 'detail-path', node.path));
    detail.appendChild(el('h2', null, isDir ? (node.path === '/' ? 'Site root' : node.name) : node.route.title));
    detail.appendChild(el('span', 'badge', isDir ? 'Folder' : node.route.kind));

    var grid = el('dl', 'detail-grid');
    var rows = isDir
      ? [
          ['Type', 'Route folder'],
          ['Routes', String(node.routes)],
          ['Path', node.path],
        ]
      : [
          ['Route', node.path],
          ['Type', node.route.kind || 'page'],
          ['Title', node.route.title],
        ];
    rows.forEach(function (pair) {
      grid.appendChild(el('dt', null, pair[0]));
      grid.appendChild(el('dd', null, pair[1]));
    });
    detail.appendChild(grid);

    var notice = el('div', 'notice');
    notice.appendChild(icon('info'));
    notice.appendChild(el('p', null, isDir
      ? 'This route folder is selected. Only route names and counts are shown; page content is intentionally unavailable in this read-only console.'
      : 'This route is selected. Only its path and metadata are shown; page copy, images and data values are intentionally unavailable in this preview.'));
    detail.appendChild(notice);
  }

  function cssEscape(value) {
    if (window.CSS && window.CSS.escape) return window.CSS.escape(value);
    return String(value).replace(/["\\]/g, '\\$&');
  }

  /* ---------------- site ---------------- */

  function renderSite() {
    main.appendChild(pageHead('Site', 'Static information about this preview and the public site it mirrors.'));

    var panel = el('section', 'panel');
    var head = el('div', 'panel-head');
    head.appendChild(el('h2', null, 'Site information'));
    head.appendChild(el('p', null, 'Generated from the repository. No live site settings are connected.'));
    panel.appendChild(head);

    var body = el('div', 'panel-body');
    var info = el('dl', 'info-grid');
    [
      ['Domain', data.site.domain],
      ['Site name', data.site.name],
      ['Admin path', data.site.adminPath],
      ['Pages', String(data.counts.pages)],
      ['Total routes', String(data.counts.routes)],
      ['Listings in snapshot', String(data.counts.listings)],
      ['Build date', formatDate(data.site.generatedAt)],
      ['Listings refreshed', formatDate(data.site.listingsUpdatedAt)],
    ].forEach(function (pair) {
      info.appendChild(el('dt', null, pair[0]));
      info.appendChild(el('dd', null, pair[1]));
    });
    body.appendChild(info);
    body.appendChild(el('p', 'site-note', 'This preview is marked noindex, nofollow and is not part of the public sitemap. It has no account system, deployment controls or editable settings.'));
    panel.appendChild(body);
    main.appendChild(panel);
  }

  /* ---------------- boot ---------------- */

  (function boot() {
    var active = false;
    try {
      active = window.sessionStorage.getItem(SESSION_KEY) === 'ok';
    } catch (err) {
      active = false;
    }
    if (active) showConsole();
    else showLogin();
  })();
})();
