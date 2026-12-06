(function () {
  const state = {
    bikes: [],
    allBikes: [],
    bookings: [],
    summary: null,
    facets: { brands: ['All'], categories: ['All'] },
    filters: {
      brand: 'All',
      category: 'All',
      search: '',
      sort: 'featured',
      inStock: false
    },
    selectedColors: {},
    compareIds: [],
    heroIndex: 0,
    activeDetailBikeId: null,
    adminTab: 'bookings'
  };

  const els = {
    statModels: document.getElementById('statModels'),
    statStock: document.getElementById('statStock'),
    statBookings: document.getElementById('statBookings'),
    heroHp: document.getElementById('heroHp'),
    heroAccel: document.getElementById('heroAccel'),
    heroSpeed: document.getElementById('heroSpeed'),
    heroWeight: document.getElementById('heroWeight'),
    heroBadge: document.getElementById('heroBadge'),
    heroModelLabel: document.getElementById('heroModelLabel'),
    heroDescription: document.getElementById('heroDescription'),
    heroBikeArt: document.getElementById('heroBikeArt'),
    heroPrice: document.getElementById('heroPrice'),
    heroSwitcher: document.getElementById('heroSwitcher'),
    heroInspectBtn: document.getElementById('heroInspectBtn'),
    searchInput: document.getElementById('searchInput'),
    categorySelect: document.getElementById('categorySelect'),
    sortSelect: document.getElementById('sortSelect'),
    inStockToggle: document.getElementById('inStockToggle'),
    brandPills: document.getElementById('brandPills'),
    bikeGrid: document.getElementById('bikeGrid'),
    resultCount: document.getElementById('resultCount'),
    openCompareBtn: document.getElementById('openCompareBtn'),
    compareCount: document.getElementById('compareCount'),
    compareTray: document.getElementById('compareTray'),
    compareSlots: document.getElementById('compareSlots'),
    clearCompareBtn: document.getElementById('clearCompareBtn'),
    launchCompareModalBtn: document.getElementById('launchCompareModalBtn'),
    compareModal: document.getElementById('compareModal'),
    closeCompareModal: document.getElementById('closeCompareModal'),
    compareTableWrap: document.getElementById('compareTableWrap'),
    detailModal: document.getElementById('detailModal'),
    closeDetailModal: document.getElementById('closeDetailModal'),
    detailCategory: document.getElementById('detailCategory'),
    detailStockBadge: document.getElementById('detailStockBadge'),
    detailTitle: document.getElementById('detailTitle'),
    detailEngineType: document.getElementById('detailEngineType'),
    detailArtFrame: document.getElementById('detailArtFrame'),
    detailSwatches: document.getElementById('detailSwatches'),
    detailSelectedColorName: document.getElementById('detailSelectedColorName'),
    detailDescription: document.getElementById('detailDescription'),
    detailSpecs: document.getElementById('detailSpecs'),
    downPctRange: document.getElementById('downPctRange'),
    tenureRange: document.getElementById('tenureRange'),
    aprRange: document.getElementById('aprRange'),
    downPctLabel: document.getElementById('downPctLabel'),
    downAmtLabel: document.getElementById('downAmtLabel'),
    tenureLabel: document.getElementById('tenureLabel'),
    aprLabel: document.getElementById('aprLabel'),
    emiOutput: document.getElementById('emiOutput'),
    bookingForm: document.getElementById('bookingForm'),
    bookingBikeId: document.getElementById('bookingBikeId'),
    bookingType: document.getElementById('bookingType'),
    bookingHint: document.getElementById('bookingHint'),
    bookingSubmitBtn: document.getElementById('bookingSubmitBtn'),
    bookingAlert: document.getElementById('bookingAlert'),
    bookingTicket: document.getElementById('bookingTicket'),
    ticketRef: document.getElementById('ticketRef'),
    ticketSummary: document.getElementById('ticketSummary'),
    bookAnotherBtn: document.getElementById('bookAnotherBtn'),
    customerName: document.getElementById('customerName'),
    customerEmail: document.getElementById('customerEmail'),
    customerPhone: document.getElementById('customerPhone'),
    preferredDate: document.getElementById('preferredDate'),
    bookingNotes: document.getElementById('bookingNotes'),
    openAdminBtn: document.getElementById('openAdminBtn'),
    adminDrawer: document.getElementById('adminDrawer'),
    closeAdminDrawer: document.getElementById('closeAdminDrawer'),
    adminBookingsCount: document.getElementById('adminBookingsCount'),
    adminPaneBookings: document.getElementById('adminPaneBookings'),
    adminPaneInventory: document.getElementById('adminPaneInventory'),
    adminPaneAddBike: document.getElementById('adminPaneAddBike'),
    addBikeForm: document.getElementById('addBikeForm'),
    addBikeAlert: document.getElementById('addBikeAlert'),
    toast: document.getElementById('toast')
  };

  function formatMoney(value) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 3200);
  }

  async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function getSelectedColor(bike) {
    const idx = state.selectedColors[bike.id] || 0;
    return bike.colorOptions?.[idx] || bike.colorOptions?.[0] || { name: 'Standard', hex: '#ef4444' };
  }

  function getFeaturedBikes() {
    const featured = state.allBikes.filter((b) => b.featured);
    return featured.length > 0 ? featured : state.allBikes.slice(0, 3);
  }

  function updateSummaryUI() {
    if (!state.summary) return;
    els.statModels.textContent = state.summary.totalModels;
    els.statStock.textContent = state.summary.totalUnitsInStock;
    els.statBookings.textContent =
      state.summary.activeTestRides + state.summary.activeReservations;
  }

  function renderHero() {
    const featured = getFeaturedBikes();
    if (featured.length === 0) return;

    if (state.heroIndex >= featured.length) {
      state.heroIndex = 0;
    }

    const bike = featured[state.heroIndex];
    const color = getSelectedColor(bike);

    els.heroBadge.textContent = bike.badge;
    els.heroModelLabel.textContent = `${bike.brand} ${bike.model}`;
    els.heroDescription.textContent = bike.description;
    els.heroHp.textContent = `${bike.horsepower} HP`;
    els.heroAccel.textContent = `${bike.zeroToHundredSec} s`;
    els.heroSpeed.textContent = `${bike.topSpeedKmh} km/h`;
    els.heroWeight.textContent = `${bike.weightKg} kg`;
    els.heroPrice.textContent = formatMoney(bike.price);
    els.heroBikeArt.innerHTML = window.ApexBikeArt.renderBikeSvg(bike, color.hex, 'hero');

    els.heroInspectBtn.onclick = () => openDetailModal(bike.id);

    els.heroSwitcher.innerHTML = featured
      .map(
        (item, idx) =>
          `<button type="button" class="stage-dot ${idx === state.heroIndex ? 'active' : ''}" data-hero-idx="${idx}" aria-label="Show ${item.brand} ${item.model}"></button>`
      )
      .join('');
  }

  function renderFacets() {
    els.brandPills.innerHTML = state.facets.brands
      .map(
        (brand) =>
          `<button type="button" class="brand-pill ${state.filters.brand === brand ? 'active' : ''}" data-brand="${brand}">${brand}</button>`
      )
      .join('');

    const currentCat = state.filters.category;
    els.categorySelect.innerHTML = state.facets.categories
      .map((cat) => `<option value="${cat}">${cat === 'All' ? 'All Categories' : cat}</option>`)
      .join('');
    els.categorySelect.value = state.facets.categories.includes(currentCat) ? currentCat : 'All';
  }

  function renderBikeGrid() {
    els.resultCount.textContent = `Showing ${state.bikes.length} ${
      state.bikes.length === 1 ? 'machine' : 'machines'
    }`;

    if (state.bikes.length === 0) {
      els.bikeGrid.innerHTML = `
        <div class="empty-state">
          <h3>No sports bikes matched your filter</h3>
          <p>Try clearing your search query or toggling off "In Stock Only".</p>
        </div>
      `;
      return;
    }

    els.bikeGrid.innerHTML = state.bikes
      .map((bike) => {
        const selected = getSelectedColor(bike);
        const isCompared = state.compareIds.includes(bike.id);
        const outOfStock = bike.stock <= 0;

        const swatches = (bike.colorOptions || [])
          .map((opt, idx) => {
            const activeIdx = state.selectedColors[bike.id] || 0;
            return `<button type="button" class="swatch-btn ${idx === activeIdx ? 'active' : ''}" style="background:${opt.hex}" data-swatch-bike="${bike.id}" data-swatch-idx="${idx}" title="${opt.name}" aria-label="Select ${opt.name}"></button>`;
          })
          .join('');

        return `
          <article class="bike-card" data-bike-id="${bike.id}">
            <div class="card-top">
              <span class="badge badge-category">${bike.category} • ${bike.year}</span>
              <span class="badge badge-stock ${outOfStock ? 'out' : ''}">
                ${outOfStock ? 'Sold Out' : `${bike.stock} in stock`}
              </span>
            </div>

            <div class="card-art">
              ${window.ApexBikeArt.renderBikeSvg(bike, selected.hex, 'card')}
            </div>

            <div class="card-title-row">
              <div>
                <div class="card-brand">${bike.brand}</div>
                <h3 class="card-title">${bike.model}</h3>
              </div>
              <div class="card-price">${formatMoney(bike.price)}</div>
            </div>

            <div class="telemetry-strip">
              <div><span>Engine</span><strong>${bike.engineCc} cc</strong></div>
              <div><span>Power</span><strong>${bike.horsepower} hp</strong></div>
              <div><span>Top Speed</span><strong>${bike.topSpeedKmh} km/h</strong></div>
            </div>

            <div class="swatch-row">
              <div class="swatch-list">${swatches}</div>
              <span class="label-muted">${selected.name}</span>
            </div>

            <div class="card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-inspect-bike="${bike.id}">
                Inspect &amp; Book
              </button>
              <button type="button" class="btn ${isCompared ? 'btn-outline' : 'btn-ghost'} btn-sm" data-compare-bike="${bike.id}">
                ${isCompared ? 'Comparing ✓' : '+ Compare'}
              </button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderCompareTray() {
    els.compareCount.textContent = state.compareIds.length;
    els.openCompareBtn.disabled = state.compareIds.length < 2;

    if (state.compareIds.length === 0) {
      els.compareTray.classList.add('hidden');
      return;
    }

    els.compareTray.classList.remove('hidden');
    els.launchCompareModalBtn.disabled = state.compareIds.length < 2;

    els.compareSlots.innerHTML = state.compareIds
      .map((id) => {
        const bike = state.allBikes.find((b) => b.id === id);
        if (!bike) return '';
        return `
          <span class="compare-chip">
            <strong>${bike.brand} ${bike.model}</strong>
            <button type="button" data-remove-compare="${bike.id}" aria-label="Remove ${bike.model}">&times;</button>
          </span>
        `;
      })
      .join('');
  }

  function updateFinanceCalculator(bike) {
    if (!bike) return;
    const downPct = Number(els.downPctRange.value);
    const months = Number(els.tenureRange.value);
    const apr = Number(els.aprRange.value);

    const downAmount = Math.round((bike.price * downPct) / 100);
    const principal = Math.max(0, bike.price - downAmount);
    const monthlyRate = apr / 100 / 12;

    let monthly = 0;
    if (monthlyRate === 0) {
      monthly = principal / months;
    } else {
      const factor = Math.pow(1 + monthlyRate, months);
      monthly = (principal * monthlyRate * factor) / (factor - 1);
    }

    els.downPctLabel.textContent = `${downPct}%`;
    els.downAmtLabel.textContent = formatMoney(downAmount);
    els.tenureLabel.textContent = `${months} months`;
    els.aprLabel.textContent = `${apr.toFixed(1)}%`;
    els.emiOutput.textContent = `${formatMoney(Math.round(monthly))} / mo`;
  }

  function setBookingMode(mode) {
    els.bookingType.value = mode;
    document.querySelectorAll('[data-booking-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.bookingType === mode);
    });

    const bike = state.allBikes.find((b) => b.id === state.activeDetailBikeId);
    if (mode === 'reservation') {
      els.bookingHint.textContent =
        'Hold a showroom unit in your selected livery. Reserving immediately allocates 1 unit from showroom stock.';
      els.bookingSubmitBtn.textContent = 'Reserve Showroom Unit';
      els.bookingSubmitBtn.disabled = Boolean(bike && bike.stock <= 0);
    } else {
      els.bookingHint.textContent =
        'Schedule a guided 30-minute paddock & highway test ride with our track specialist.';
      els.bookingSubmitBtn.textContent = 'Confirm Test Ride Request';
      els.bookingSubmitBtn.disabled = false;
    }
  }

  function openDetailModal(bikeId) {
    const bike = state.allBikes.find((b) => b.id === bikeId);
    if (!bike) return;

    state.activeDetailBikeId = bike.id;
    const color = getSelectedColor(bike);
    const outOfStock = bike.stock <= 0;

    els.detailCategory.textContent = `${bike.category} • ${bike.year}`;
    els.detailStockBadge.textContent = outOfStock ? 'Out of Stock' : `${bike.stock} Units Available`;
    els.detailStockBadge.classList.toggle('out', outOfStock);
    els.detailTitle.textContent = `${bike.brand} ${bike.model}`;
    els.detailEngineType.textContent = `${bike.engineType} • ${formatMoney(bike.price)}`;
    els.detailDescription.textContent = bike.description;
    els.detailArtFrame.innerHTML = window.ApexBikeArt.renderBikeSvg(bike, color.hex, 'detail');
    els.detailSelectedColorName.textContent = color.name;

    const activeIdx = state.selectedColors[bike.id] || 0;
    els.detailSwatches.innerHTML = (bike.colorOptions || [])
      .map(
        (opt, idx) =>
          `<button type="button" class="swatch-btn ${idx === activeIdx ? 'active' : ''}" style="background:${opt.hex}" data-detail-swatch="${idx}" title="${opt.name}"></button>`
      )
      .join('');

    const pwrRatio = (bike.horsepower / bike.weightKg).toFixed(2);
    const specs = [
      ['Displacement', `${bike.engineCc} cc`],
      ['Max Power', `${bike.horsepower} HP`],
      ['Peak Torque', `${bike.torqueNm} Nm`],
      ['Top Speed', `${bike.topSpeedKmh} km/h`],
      ['0–100 km/h', `${bike.zeroToHundredSec} sec`],
      ['Curb/Dry Weight', `${bike.weightKg} kg`],
      ['Power/Weight', `${pwrRatio} hp/kg`],
      ['Brakes', bike.brakes],
      ['Suspension', bike.suspension]
    ];

    els.detailSpecs.innerHTML = specs
      .map(([label, val]) => `<div class="spec-cell"><span>${label}</span><strong>${val}</strong></div>`)
      .join('');

    els.bookingBikeId.value = bike.id;
    els.bookingAlert.classList.add('hidden');
    els.bookingForm.classList.remove('hidden');
    els.bookingTicket.classList.add('hidden');

    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    if (!els.preferredDate.value) {
      els.preferredDate.value = tomorrow;
    }
    els.preferredDate.min = new Date().toISOString().slice(0, 10);

    setBookingMode('test_ride');
    updateFinanceCalculator(bike);
    els.detailModal.classList.remove('hidden');
  }

  function openCompareModal() {
    const selected = state.compareIds
      .map((id) => state.allBikes.find((b) => b.id === id))
      .filter(Boolean);

    if (selected.length < 2) return;

    const metrics = [
      { label: 'Price', best: 'min', format: (b) => formatMoney(b.price), val: (b) => b.price },
      { label: 'Displacement', best: 'max', format: (b) => `${b.engineCc} cc`, val: (b) => b.engineCc },
      { label: 'Horsepower', best: 'max', format: (b) => `${b.horsepower} HP`, val: (b) => b.horsepower },
      { label: 'Torque', best: 'max', format: (b) => `${b.torqueNm} Nm`, val: (b) => b.torqueNm },
      { label: 'Top Speed', best: 'max', format: (b) => `${b.topSpeedKmh} km/h`, val: (b) => b.topSpeedKmh },
      { label: '0–100 km/h', best: 'min', format: (b) => `${b.zeroToHundredSec} s`, val: (b) => b.zeroToHundredSec },
      { label: 'Weight', best: 'min', format: (b) => `${b.weightKg} kg`, val: (b) => b.weightKg },
      {
        label: 'Power / Weight',
        best: 'max',
        format: (b) => `${(b.horsepower / b.weightKg).toFixed(2)} hp/kg`,
        val: (b) => b.horsepower / b.weightKg
      }
    ];

    const headerCols = selected
      .map((b) => `<th>${b.brand} ${b.model}<br/><span class="label-muted">${b.category}</span></th>`)
      .join('');

    const rows = metrics
      .map((m) => {
        const vals = selected.map(m.val);
        const target = m.best === 'min' ? Math.min(...vals) : Math.max(...vals);
        const cells = selected
          .map((b) => {
            const isBest = m.val(b) === target;
            return `<td class="${isBest ? 'compare-best' : ''}">${m.format(b)}</td>`;
          })
          .join('');
        return `<tr><th>${m.label}</th>${cells}</tr>`;
      })
      .join('');

    els.compareTableWrap.innerHTML = `
      <table class="compare-table">
        <thead>
          <tr><th>Specification</th>${headerCols}</tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
    els.compareModal.classList.remove('hidden');
  }

  function renderAdminDrawer() {
    els.adminBookingsCount.textContent = state.bookings.length;

    els.adminPaneBookings.innerHTML =
      state.bookings.length === 0
        ? '<p class="label-muted">No test rides or reservations recorded yet.</p>'
        : `<div class="admin-list">${state.bookings
            .map(
              (bk) => `
          <div class="admin-item">
            <div class="admin-item-head">
              <strong>${bk.id} • ${bk.bikeLabel}</strong>
              <span class="status-pill status-${bk.status}">${bk.status}</span>
            </div>
            <div class="label-muted">
              ${bk.type === 'reservation' ? 'Unit Reservation' : 'Test Ride'} • ${bk.selectedColor} • Date: ${bk.preferredDate}
            </div>
            <div>${bk.customerName} (${bk.email} • ${bk.phone})</div>
            ${bk.notes ? `<div class="label-muted">“${bk.notes}”</div>` : ''}
            <div class="admin-item-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-bk-id="${bk.id}" data-bk-status="confirmed">Confirm</button>
              <button type="button" class="btn btn-ghost btn-sm" data-bk-id="${bk.id}" data-bk-status="completed">Complete</button>
              <button type="button" class="btn btn-outline btn-sm" data-bk-id="${bk.id}" data-bk-status="cancelled">Cancel</button>
            </div>
          </div>`
            )
            .join('')}</div>`;

    els.adminPaneInventory.innerHTML = `<div class="admin-list">${state.allBikes
      .map(
        (bike) => `
        <div class="admin-item">
          <div class="admin-item-head">
            <strong>${bike.brand} ${bike.model}</strong>
            <span>${formatMoney(bike.price)}</span>
          </div>
          <div class="label-muted">${bike.category} • ${bike.engineCc} cc • ${bike.horsepower} HP</div>
          <div class="admin-item-actions">
            <span>Stock: <strong>${bike.stock}</strong></span>
            <button type="button" class="btn btn-ghost btn-sm" data-stock-bike="${bike.id}" data-stock-delta="-1">-1</button>
            <button type="button" class="btn btn-ghost btn-sm" data-stock-bike="${bike.id}" data-stock-delta="1">+1</button>
            <button type="button" class="btn btn-outline btn-sm" data-delete-bike="${bike.id}">Remove</button>
          </div>
        </div>`
      )
      .join('')}</div>`;
  }

  async function fetchFilteredBikes() {
    const params = new URLSearchParams();
    if (state.filters.brand !== 'All') params.set('brand', state.filters.brand);
    if (state.filters.category !== 'All') params.set('category', state.filters.category);
    if (state.filters.search.trim()) params.set('search', state.filters.search.trim());
    if (state.filters.sort) params.set('sort', state.filters.sort);
    if (state.filters.inStock) params.set('inStock', 'true');

    const data = await api(`/api/bikes?${params.toString()}`);
    state.bikes = data.bikes;
    state.facets = data.facets;
    state.summary = data.summary;

    renderFacets();
    renderBikeGrid();
    updateSummaryUI();
  }

  async function refreshAllData() {
    const [allRes, filteredRes, bookingsRes] = await Promise.all([
      api('/api/bikes'),
      api(
        `/api/bikes?${new URLSearchParams({
          ...(state.filters.brand !== 'All' ? { brand: state.filters.brand } : {}),
          ...(state.filters.category !== 'All' ? { category: state.filters.category } : {}),
          ...(state.filters.search.trim() ? { search: state.filters.search.trim() } : {}),
          sort: state.filters.sort,
          ...(state.filters.inStock ? { inStock: 'true' } : {})
        }).toString()}`
      ),
      api('/api/bookings')
    ]);

    state.allBikes = allRes.bikes;
    state.bikes = filteredRes.bikes;
    state.facets = filteredRes.facets;
    state.bookings = bookingsRes.bookings;
    state.summary = filteredRes.summary;

    renderHero();
    renderFacets();
    renderBikeGrid();
    renderCompareTray();
    updateSummaryUI();
    renderAdminDrawer();
  }

  function bindEvents() {
    let searchTimer;
    els.searchInput.addEventListener('input', (e) => {
      state.filters.search = e.target.value;
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => fetchFilteredBikes(), 180);
    });

    els.categorySelect.addEventListener('change', (e) => {
      state.filters.category = e.target.value;
      fetchFilteredBikes();
    });

    els.sortSelect.addEventListener('change', (e) => {
      state.filters.sort = e.target.value;
      fetchFilteredBikes();
    });

    els.inStockToggle.addEventListener('change', (e) => {
      state.filters.inStock = e.target.checked;
      fetchFilteredBikes();
    });

    els.brandPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-brand]');
      if (!btn) return;
      state.filters.brand = btn.dataset.brand;
      fetchFilteredBikes();
    });

    els.heroSwitcher.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-hero-idx]');
      if (!dot) return;
      state.heroIndex = Number(dot.dataset.heroIdx);
      renderHero();
    });

    els.bikeGrid.addEventListener('click', (e) => {
      const swatchBtn = e.target.closest('[data-swatch-bike]');
      if (swatchBtn) {
        const bikeId = swatchBtn.dataset.swatchBike;
        state.selectedColors[bikeId] = Number(swatchBtn.dataset.swatchIdx);
        renderBikeGrid();
        renderHero();
        return;
      }

      const inspectBtn = e.target.closest('[data-inspect-bike]');
      if (inspectBtn) {
        openDetailModal(inspectBtn.dataset.inspectBike);
        return;
      }

      const compareBtn = e.target.closest('[data-compare-bike]');
      if (compareBtn) {
        const bikeId = compareBtn.dataset.compareBike;
        const idx = state.compareIds.indexOf(bikeId);
        if (idx >= 0) {
          state.compareIds.splice(idx, 1);
        } else if (state.compareIds.length >= 3) {
          showToast('You can compare up to 3 sports bikes at a time.');
          return;
        } else {
          state.compareIds.push(bikeId);
        }
        renderBikeGrid();
        renderCompareTray();
      }
    });

    els.compareSlots.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-remove-compare]');
      if (!removeBtn) return;
      state.compareIds = state.compareIds.filter((id) => id !== removeBtn.dataset.removeCompare);
      renderBikeGrid();
      renderCompareTray();
    });

    els.clearCompareBtn.addEventListener('click', () => {
      state.compareIds = [];
      renderBikeGrid();
      renderCompareTray();
    });

    els.openCompareBtn.addEventListener('click', openCompareModal);
    els.launchCompareModalBtn.addEventListener('click', openCompareModal);
    els.closeCompareModal.addEventListener('click', () => els.compareModal.classList.add('hidden'));
    els.compareModal.addEventListener('click', (e) => {
      if (e.target === els.compareModal) els.compareModal.classList.add('hidden');
    });

    els.closeDetailModal.addEventListener('click', () => els.detailModal.classList.add('hidden'));
    els.detailModal.addEventListener('click', (e) => {
      if (e.target === els.detailModal) els.detailModal.classList.add('hidden');
    });

    els.detailSwatches.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-detail-swatch]');
      if (!btn || !state.activeDetailBikeId) return;
      state.selectedColors[state.activeDetailBikeId] = Number(btn.dataset.detailSwatch);
      openDetailModal(state.activeDetailBikeId);
      renderBikeGrid();
      renderHero();
    });

    [els.downPctRange, els.tenureRange, els.aprRange].forEach((input) => {
      input.addEventListener('input', () => {
        const bike = state.allBikes.find((b) => b.id === state.activeDetailBikeId);
        updateFinanceCalculator(bike);
      });
    });

    document.querySelectorAll('[data-booking-type]').forEach((btn) => {
      btn.addEventListener('click', () => setBookingMode(btn.dataset.bookingType));
    });

    els.bookingForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      els.bookingAlert.classList.add('hidden');

      const bike = state.allBikes.find((b) => b.id === els.bookingBikeId.value);
      const selectedColor = bike ? getSelectedColor(bike).name : 'Standard';

      try {
        const res = await api('/api/bookings', {
          method: 'POST',
          body: JSON.stringify({
            type: els.bookingType.value,
            bikeId: els.bookingBikeId.value,
            selectedColor,
            customerName: els.customerName.value,
            email: els.customerEmail.value,
            phone: els.customerPhone.value,
            preferredDate: els.preferredDate.value,
            notes: els.bookingNotes.value
          })
        });

        els.bookingForm.classList.add('hidden');
        els.bookingTicket.classList.remove('hidden');
        els.ticketRef.textContent = res.booking.id;
        els.ticketSummary.textContent = `${
          res.booking.type === 'reservation' ? 'Showroom unit reserved' : 'Test ride scheduled'
        } for ${res.booking.bikeLabel} (${res.booking.selectedColor}) on ${res.booking.preferredDate}.`;

        showToast(`Booking ${res.booking.id} submitted!`);
        await refreshAllData();
      } catch (err) {
        els.bookingAlert.textContent = err.message;
        els.bookingAlert.classList.remove('hidden');
      }
    });

    els.bookAnotherBtn.addEventListener('click', () => {
      els.bookingForm.reset();
      if (state.activeDetailBikeId) {
        openDetailModal(state.activeDetailBikeId);
      }
    });

    els.openAdminBtn.addEventListener('click', () => {
      renderAdminDrawer();
      els.adminDrawer.classList.remove('hidden');
    });
    els.closeAdminDrawer.addEventListener('click', () => els.adminDrawer.classList.add('hidden'));
    els.adminDrawer.addEventListener('click', (e) => {
      if (e.target === els.adminDrawer) els.adminDrawer.classList.add('hidden');
    });

    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.adminTab = btn.dataset.adminTab;
        document.querySelectorAll('[data-admin-tab]').forEach((b) => {
          b.classList.toggle('active', b.dataset.adminTab === state.adminTab);
        });
        els.adminPaneBookings.classList.toggle('hidden', state.adminTab !== 'bookings');
        els.adminPaneInventory.classList.toggle('hidden', state.adminTab !== 'inventory');
        els.adminPaneAddBike.classList.toggle('hidden', state.adminTab !== 'add-bike');
      });
    });

    els.adminPaneBookings.addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-bk-id]');
      if (!btn) return;
      try {
        await api(`/api/bookings/${btn.dataset.bkId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: btn.dataset.bkStatus })
        });
        showToast(`Booking ${btn.dataset.bkId} marked ${btn.dataset.bkStatus}.`);
        await refreshAllData();
      } catch (err) {
        showToast(err.message);
      }
    });

    els.adminPaneInventory.addEventListener('click', async (e) => {
      const stockBtn = e.target.closest('[data-stock-bike]');
      if (stockBtn) {
        const bike = state.allBikes.find((b) => b.id === stockBtn.dataset.stockBike);
        if (!bike) return;
        const nextStock = Math.max(0, bike.stock + Number(stockBtn.dataset.stockDelta));
        try {
          await api(`/api/bikes/${bike.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ stock: nextStock })
          });
          showToast(`${bike.model} stock updated to ${nextStock}.`);
          await refreshAllData();
        } catch (err) {
          showToast(err.message);
        }
        return;
      }

      const deleteBtn = e.target.closest('[data-delete-bike]');
      if (deleteBtn) {
        const bikeId = deleteBtn.dataset.deleteBike;
        try {
          await api(`/api/bikes/${bikeId}`, { method: 'DELETE' });
          state.compareIds = state.compareIds.filter((id) => id !== bikeId);
          showToast('Motorcycle removed from showroom floor.');
          await refreshAllData();
        } catch (err) {
          showToast(err.message);
        }
      }
    });

    els.addBikeForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      els.addBikeAlert.classList.add('hidden');
      try {
        const payload = {
          brand: document.getElementById('newBrand').value,
          model: document.getElementById('newModel').value,
          category: document.getElementById('newCategory').value,
          price: Number(document.getElementById('newPrice').value),
          engineCc: Number(document.getElementById('newCc').value),
          horsepower: Number(document.getElementById('newHp').value),
          topSpeedKmh: Number(document.getElementById('newTopSpeed').value),
          weightKg: Number(document.getElementById('newWeight').value),
          stock: Number(document.getElementById('newStock').value),
          engineType: document.getElementById('newEngineType').value || 'Inline-4 DOHC',
          description: document.getElementById('newDescription').value,
          featured: document.getElementById('newFeatured').checked,
          colorOptions: [
            { name: 'Custom Livery', hex: document.getElementById('newColorHex').value },
            { name: 'Stealth Carbon', hex: '#27272a' }
          ]
        };

        const res = await api('/api/bikes', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        els.addBikeForm.reset();
        showToast(`Added ${res.bike.brand} ${res.bike.model} to showroom!`);
        await refreshAllData();
      } catch (err) {
        els.addBikeAlert.textContent = err.message;
        els.addBikeAlert.classList.remove('hidden');
      }
    });
  }

  async function init() {
    bindEvents();
    try {
      await refreshAllData();
    } catch (err) {
      els.bikeGrid.innerHTML = `
        <div class="empty-state">
          <h3>Unable to load showroom inventory</h3>
          <p>${err.message}</p>
        </div>
      `;
    }
  }

  init();
})();
