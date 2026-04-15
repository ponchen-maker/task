/* ============================================================
   app.js — SkyCompare 機票比價系統主程式
   ============================================================ */

(function () {
  'use strict';

  // ─── State ───────────────────────────────────────────────
  const state = {
    tripType: 'roundtrip',
    from: '台北 (TPE)',
    to: '',
    toCode: '',
    departDate: '',
    returnDate: '',
    passengers: 1,
    flights: [],
    sortBy: 'price',
    alerts: JSON.parse(localStorage.getItem('skycompare_alerts') || '[]'),
    yearlyPrices: null,
  };

  // ─── DOM References ──────────────────────────────────────
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const dom = {
    tripBtns: $$('.trip-btn'),
    fromInput: $('#from-input'),
    toInput: $('#to-input'),
    departDate: $('#depart-date'),
    returnDate: $('#return-date'),
    returnGroup: $('#fg-return'),
    passengers: $('#passengers'),
    searchForm: $('#search-form'),
    swapBtn: $('#swap-btn'),
    searchSubmit: $('#search-submit'),
    loadingOverlay: $('#loading-overlay'),
    resultsSection: $('#results'),
    resultsTitle: $('#results-title'),
    flightResults: $('#flight-results'),
    statLowest: $('#stat-lowest'),
    statAverage: $('#stat-average'),
    statHighest: $('#stat-highest'),
    statStatus: $('#stat-status'),
    sortBtns: $$('.sort-btn'),
    trendsSection: $('#trends'),
    chartRoute: $('#chart-route'),
    priceChart: $('#price-chart'),
    chartInsights: $('#chart-insights'),
    alertsSection: $('#alerts'),
    alertForm: $('#alert-form'),
    alertRoute: $('#alert-route'),
    alertTargetPrice: $('#alert-target-price'),
    alertType: $('#alert-type'),
    alertEmail: $('#alert-email'),
    alertsList: $('#alerts-list'),
    toastContainer: $('#toast-container'),
    navLinks: $$('.nav-link'),
    destinationsList: $('#destinations-list'),
  };

  // ─── Initialize ──────────────────────────────────────────
  function init() {
    setDefaultDates();
    populateDestinations();
    bindEvents();
    renderAlerts();
    showSection('search');

    // 模擬價格監測（每 30 秒檢查一次已設定的警示）
    setInterval(checkPriceAlerts, 30000);
  }

  function setDefaultDates() {
    const today = new Date();
    const depart = new Date(today);
    depart.setDate(today.getDate() + 14);
    const ret = new Date(depart);
    ret.setDate(depart.getDate() + 7);

    dom.departDate.value = formatDate(depart);
    dom.returnDate.value = formatDate(ret);
    dom.departDate.min = formatDate(today);
    dom.returnDate.min = formatDate(depart);
  }

  function formatDate(d) {
    return d.toISOString().split('T')[0];
  }

  function populateDestinations() {
    DESTINATIONS.forEach((dest) => {
      const opt = document.createElement('option');
      opt.value = `${dest.emoji} ${dest.city}, ${dest.country} (${dest.code})`;
      dom.destinationsList.appendChild(opt);
    });
  }

  // ─── Events ──────────────────────────────────────────────
  function bindEvents() {
    // Trip type
    dom.tripBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        dom.tripBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.tripType = btn.dataset.type;
        toggleReturnDate();
      });
    });

    // Swap
    dom.swapBtn.addEventListener('click', () => {
      const tmp = dom.fromInput.value;
      dom.fromInput.value = dom.toInput.value;
      dom.toInput.value = tmp;
    });

    // Depart date change → update return min
    dom.departDate.addEventListener('change', () => {
      dom.returnDate.min = dom.departDate.value;
      if (dom.returnDate.value && dom.returnDate.value < dom.departDate.value) {
        const d = new Date(dom.departDate.value);
        d.setDate(d.getDate() + 7);
        dom.returnDate.value = formatDate(d);
      }
    });

    // Search
    dom.searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleSearch();
    });

    // Sort
    dom.sortBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        dom.sortBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.sortBy = btn.dataset.sort;
        renderFlights();
      });
    });

    // Nav
    dom.navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.dataset.section;
        showSection(section);
        dom.navLinks.forEach((l) => l.classList.remove('active'));
        link.classList.add('active');
      });
    });

    // Alert form
    dom.alertForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleCreateAlert();
    });
  }

  function toggleReturnDate() {
    if (state.tripType === 'oneway') {
      dom.returnGroup.classList.add('hidden-field');
    } else {
      dom.returnGroup.classList.remove('hidden-field');
    }
  }

  function showSection(name) {
    // Always show search
    dom.resultsSection.classList.toggle('hidden', !state.flights.length);
    dom.trendsSection.classList.toggle('hidden', name !== 'trends' || !state.yearlyPrices);
    dom.alertsSection.classList.toggle('hidden', name !== 'alerts');

    if (name === 'trends' && !state.yearlyPrices) {
      showToast('info', '尚未搜尋', '請先搜尋航班才能查看價格趨勢');
    }
    if (name === 'alerts' && !state.toCode) {
      // still show alerts section
      dom.alertsSection.classList.remove('hidden');
    }
  }

  // ─── Search ──────────────────────────────────────────────
  function handleSearch() {
    const toValue = dom.toInput.value.trim();
    if (!toValue) {
      showToast('error', '請輸入目的地', '請選擇或輸入你想前往的城市');
      dom.toInput.focus();
      return;
    }

    // Parse destination code
    const codeMatch = toValue.match(/\(([A-Z]{3})\)/);
    let destCode = codeMatch ? codeMatch[1] : null;

    if (!destCode) {
      // Try to find by city/country name
      const dest = DESTINATIONS.find(
        (d) => toValue.includes(d.city) || toValue.includes(d.country) || toValue.includes(d.code)
      );
      if (dest) destCode = dest.code;
    }

    if (!destCode || !BASE_PRICES[destCode]) {
      showToast('error', '找不到目的地', '請從下拉選單選取有效的目的地');
      return;
    }

    if (!dom.departDate.value) {
      showToast('error', '請選擇日期', '請選擇出發日期');
      return;
    }

    state.toCode = destCode;
    state.to = toValue;
    state.departDate = dom.departDate.value;
    state.returnDate = dom.returnDate.value;
    state.passengers = parseInt(dom.passengers.value);

    // Show loading
    dom.loadingOverlay.classList.remove('hidden');

    setTimeout(() => {
      // Generate flights
      state.flights = generateFlights(
        destCode,
        state.departDate,
        state.tripType,
        state.returnDate
      );

      // Generate yearly prices
      state.yearlyPrices = generateYearlyPrices(destCode);

      // Update alert form
      const dest = DESTINATIONS.find((d) => d.code === destCode);
      dom.alertRoute.value = `台北 → ${dest ? dest.city : destCode}`;

      // Hide loading
      dom.loadingOverlay.classList.add('hidden');

      // Show results
      renderResults();
      renderPriceChart();
      checkPriceAlerts();

      // Show sections
      dom.resultsSection.classList.remove('hidden');
      dom.trendsSection.classList.remove('hidden');

      // Scroll to results
      dom.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

      // Activate nav
      dom.navLinks.forEach((l) => l.classList.remove('active'));
      dom.navLinks[0].classList.add('active');
    }, 1800);
  }

  // ─── Render Results ──────────────────────────────────────
  function renderResults() {
    const dest = DESTINATIONS.find((d) => d.code === state.toCode);
    const destName = dest ? `${dest.emoji} ${dest.city}` : state.toCode;
    const typeText = state.tripType === 'roundtrip' ? '來回' : '單程';

    dom.resultsTitle.textContent = `台北 → ${destName} ${typeText}機票`;

    // Price stats
    const prices = state.flights.map((f) => f.price * state.passengers);
    const lowest = Math.min(...prices);
    const highest = Math.max(...prices);
    const average = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length / 100) * 100;

    dom.statLowest.textContent = `NT$ ${lowest.toLocaleString()}`;
    dom.statAverage.textContent = `NT$ ${average.toLocaleString()}`;
    dom.statHighest.textContent = `NT$ ${highest.toLocaleString()}`;

    // Price status evaluation
    const yearlyAvg = state.yearlyPrices
      ? Math.round(state.yearlyPrices.reduce((a, b) => a + b, 0) / 12)
      : average;
    const ratio = lowest / yearlyAvg;

    let statusText, statusClass;
    if (ratio <= 0.85) {
      statusText = '🟢 歷史低點';
      statusClass = 'low';
      showToast('success', '🎉 價格處於低點！', `目前價格低於年均價 ${Math.round((1 - ratio) * 100)}%，建議把握機會！`);
    } else if (ratio <= 1.0) {
      statusText = '🟡 價格合理';
      statusClass = '';
    } else if (ratio <= 1.15) {
      statusText = '🟠 略高於平均';
      statusClass = '';
      showToast('warning', '價格偏高', '目前價格略高於年均價，可以再觀望');
    } else {
      statusText = '🔴 歷史高點';
      statusClass = 'high';
      showToast('warning', '⚠️ 價格處於高點！', `目前價格高於年均價 ${Math.round((ratio - 1) * 100)}%，建議等待降價`);
    }
    dom.statStatus.textContent = statusText;
    dom.statStatus.className = `price-stat-value ${statusClass}`;

    renderFlights();
  }

  function renderFlights() {
    const sorted = [...state.flights];

    switch (state.sortBy) {
      case 'price':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'duration':
        sorted.sort((a, b) => parseFloat(a.duration) - parseFloat(b.duration));
        break;
      case 'departure':
        sorted.sort((a, b) => a.departTime.localeCompare(b.departTime));
        break;
    }

    const lowestPrice = Math.min(...sorted.map((f) => f.price));
    const yearlyAvg = state.yearlyPrices
      ? Math.round(
          state.yearlyPrices.reduce((a, b) => a + b, 0) / 12 /
          (state.tripType === 'roundtrip' ? 1 : 1)
        )
      : lowestPrice;

    dom.flightResults.innerHTML = sorted
      .map((flight, idx) => {
        const totalPrice = flight.price * state.passengers;
        const isBest = flight.price === lowestPrice;
        const priceLevel = flight.price <= yearlyAvg * 0.88 ? 'low' : flight.price >= yearlyAvg * 1.12 ? 'high' : 'mid';
        const priceLevelText = priceLevel === 'low' ? '低於均價' : priceLevel === 'high' ? '高於均價' : '接近均價';

        return `
        <div class="flight-card ${isBest ? 'best-deal' : ''}" style="animation-delay: ${idx * 0.08}s" data-flight-id="${flight.id}">
          <div class="flight-info">
            <div class="flight-airline">
              <div class="airline-logo" style="background: ${flight.airline.color}">
                ${flight.airline.shortName}
              </div>
              <div>
                <div class="airline-name">${flight.airline.name}</div>
                <div class="airline-code">${flight.airline.code}-${Math.floor(Math.random() * 900 + 100)}</div>
              </div>
            </div>
            <div class="flight-route">
              <div class="flight-time">
                <div class="flight-time-value">${flight.departTime}</div>
                <div class="flight-time-code">TPE</div>
              </div>
              <div class="flight-path">
                <div class="flight-duration">${flight.durationText}</div>
                <div class="flight-line"></div>
                <div class="flight-stops ${flight.stops === 0 ? 'direct' : ''}">${flight.stopText}</div>
              </div>
              <div class="flight-time">
                <div class="flight-time-value">${flight.arriveTime}${flight.nextDay ? '<sup style="font-size:10px;color:var(--warning)">+1</sup>' : ''}</div>
                <div class="flight-time-code">${flight.destCode}</div>
              </div>
            </div>
          </div>
          <div class="flight-price-section">
            <div class="flight-price">NT$ ${totalPrice.toLocaleString()}</div>
            <div class="flight-price-note">${state.passengers > 1 ? `${state.passengers} 位乘客 · ` : ''}${state.tripType === 'roundtrip' ? '來回含稅' : '單程含稅'}</div>
            <span class="price-tag ${priceLevel}">${priceLevelText}</span>
            <button class="flight-book-btn" onclick="window.open('https://www.google.com/travel/flights?q=flights+from+TPE+to+${flight.destCode}','_blank')">
              查看詳情 →
            </button>
          </div>
        </div>`;
      })
      .join('');
  }

  // ─── Price Chart ─────────────────────────────────────────
  function renderPriceChart() {
    if (!state.yearlyPrices) return;

    const canvas = dom.priceChart;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    // High DPI
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = 350 * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = '350px';
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = 350;
    const padding = { top: 30, right: 30, bottom: 50, left: 70 };
    const chartW = W - padding.left - padding.right;
    const chartH = H - padding.top - padding.bottom;

    const prices = state.yearlyPrices;
    const tripMult = state.tripType === 'roundtrip' ? 1.85 : 1;
    const adjustedPrices = prices.map((p) => Math.round(p * tripMult / 100) * 100);

    const minP = Math.min(...adjustedPrices) * 0.9;
    const maxP = Math.max(...adjustedPrices) * 1.1;
    const range = maxP - minP;

    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const currentMonth = new Date().getMonth();

    // Clear
    ctx.clearRect(0, 0, W, H);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    const gridLines = 5;
    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartH / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(W - padding.right, y);
      ctx.stroke();

      // Price label
      const val = maxP - (range / gridLines) * i;
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`$${Math.round(val).toLocaleString()}`, padding.left - 10, y + 4);
    }

    // Calculate points
    const points = adjustedPrices.map((p, i) => ({
      x: padding.left + (chartW / 11) * i,
      y: padding.top + chartH - ((p - minP) / range) * chartH,
      price: p,
      month: i,
    }));

    // Gradient fill under curve
    const gradient = ctx.createLinearGradient(0, padding.top, 0, H - padding.bottom);
    gradient.addColorStop(0, 'rgba(0, 98, 227, 0.2)');
    gradient.addColorStop(1, 'rgba(0, 98, 227, 0.01)');

    ctx.beginPath();
    ctx.moveTo(points[0].x, H - padding.bottom);
    points.forEach((p, i) => {
      if (i === 0) {
        ctx.lineTo(p.x, p.y);
      } else {
        const prev = points[i - 1];
        const cpx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
      }
    });
    ctx.lineTo(points[11].x, H - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    points.forEach((p, i) => {
      if (i === 0) {
        ctx.moveTo(p.x, p.y);
      } else {
        const prev = points[i - 1];
        const cpx = (prev.x + p.x) / 2;
        ctx.bezierCurveTo(cpx, prev.y, cpx, p.y, p.x, p.y);
      }
    });
    ctx.strokeStyle = '#4a90f7';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Average line
    const avg = adjustedPrices.reduce((a, b) => a + b, 0) / 12;
    const avgY = padding.top + chartH - ((avg - minP) / range) * chartH;
    ctx.beginPath();
    ctx.setLineDash([6, 4]);
    ctx.moveTo(padding.left, avgY);
    ctx.lineTo(W - padding.right, avgY);
    ctx.strokeStyle = 'rgba(243, 156, 18, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(243, 156, 18, 0.7)';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`均價 $${Math.round(avg).toLocaleString()}`, W - padding.right + 4, avgY + 4);

    // Data points
    const minIdx = adjustedPrices.indexOf(Math.min(...adjustedPrices));
    const maxIdx = adjustedPrices.indexOf(Math.max(...adjustedPrices));

    points.forEach((p, i) => {
      let color = '#4a90f7';
      let radius = 4;
      let showLabel = false;

      if (i === minIdx) {
        color = '#00b386';
        radius = 7;
        showLabel = true;
      } else if (i === maxIdx) {
        color = '#e74c3c';
        radius = 7;
        showLabel = true;
      } else if (i === currentMonth) {
        color = '#4a90f7';
        radius = 7;
        showLabel = true;

        // Glow effect for current month
        ctx.beginPath();
        ctx.arc(p.x, p.y, 14, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(74, 144, 247, 0.15)';
        ctx.fill();
      }

      // Point
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Label
      if (showLabel) {
        const labelY = i === maxIdx ? p.y - 16 : p.y + 22;
        ctx.fillStyle = color;
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`$${p.price.toLocaleString()}`, p.x, labelY);
      }

      // Month label
      ctx.fillStyle = i === currentMonth ? '#4a90f7' : 'rgba(255,255,255,0.4)';
      ctx.font = `${i === currentMonth ? 'bold ' : ''}12px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(months[i], p.x, H - padding.bottom + 24);
    });

    // Route label
    const dest = DESTINATIONS.find((d) => d.code === state.toCode);
    dom.chartRoute.textContent = `台北 TPE → ${dest ? dest.city : state.toCode} ${state.toCode} · ${state.tripType === 'roundtrip' ? '來回' : '單程'}`;

    // Insights
    renderChartInsights(adjustedPrices, avg, minIdx, maxIdx, currentMonth);
  }

  function renderChartInsights(prices, avg, minIdx, maxIdx, currentMonth) {
    const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    const currentPrice = prices[currentMonth];
    const minPrice = prices[minIdx];
    const maxPrice = prices[maxIdx];
    const savingsVsMax = Math.round(((maxPrice - minPrice) / maxPrice) * 100);
    const vsAvg = Math.round(((currentPrice - avg) / avg) * 100);

    dom.chartInsights.innerHTML = `
      <div class="insight-card">
        <div class="insight-icon">📉</div>
        <div class="insight-title">全年最低價格</div>
        <div class="insight-value good">NT$ ${minPrice.toLocaleString()}</div>
        <div class="insight-desc">${months[minIdx]}，比高點便宜 ${savingsVsMax}%</div>
      </div>
      <div class="insight-card">
        <div class="insight-icon">📈</div>
        <div class="insight-title">全年最高價格</div>
        <div class="insight-value bad">NT$ ${maxPrice.toLocaleString()}</div>
        <div class="insight-desc">${months[maxIdx]}份為旺季高峰</div>
      </div>
      <div class="insight-card">
        <div class="insight-icon">📊</div>
        <div class="insight-title">目前月份 (${months[currentMonth]})</div>
        <div class="insight-value ${vsAvg <= -5 ? 'good' : vsAvg >= 5 ? 'bad' : 'warn'}">NT$ ${currentPrice.toLocaleString()}</div>
        <div class="insight-desc">${vsAvg > 0 ? '高於' : '低於'}年均價 ${Math.abs(vsAvg)}%</div>
      </div>
      <div class="insight-card">
        <div class="insight-icon">💡</div>
        <div class="insight-title">購票建議</div>
        <div class="insight-value ${vsAvg <= -5 ? 'good' : vsAvg >= 5 ? 'bad' : 'warn'}">${
          vsAvg <= -10 ? '立即購買！' : vsAvg <= -5 ? '適合購買' : vsAvg <= 5 ? '可以觀望' : vsAvg <= 15 ? '建議等待' : '不建議購買'
        }</div>
        <div class="insight-desc">${
          vsAvg <= -5
            ? `建議在${months[minIdx]}或${months[minIdx === 11 ? 0 : minIdx + 1]}購買最划算`
            : `${months[minIdx]}是最佳購票時機`
        }</div>
      </div>
    `;
  }

  // ─── Alerts ──────────────────────────────────────────────
  function handleCreateAlert() {
    const route = dom.alertRoute.value;
    const targetPrice = parseInt(dom.alertTargetPrice.value);
    const type = dom.alertType.value;
    const email = dom.alertEmail.value;

    if (!route || route === '') {
      showToast('error', '請先搜尋航班', '搜尋航班後才能設定價格警示');
      return;
    }
    if (!targetPrice || targetPrice <= 0) {
      showToast('error', '請輸入目標價格', '請輸入有效的目標價格');
      return;
    }
    if (!email) {
      showToast('error', '請輸入信箱', '請填寫接收通知的電子信箱');
      return;
    }

    const alert = {
      id: Date.now().toString(36),
      route,
      destCode: state.toCode,
      targetPrice,
      type,
      email,
      tripType: state.tripType,
      createdAt: new Date().toISOString(),
      active: true,
    };

    state.alerts.push(alert);
    saveAlerts();
    renderAlerts();

    // Reset form
    dom.alertTargetPrice.value = '';
    dom.alertEmail.value = '';

    showToast('success', '警示已建立！', `當 ${route} 價格${type === 'below' ? '低於' : type === 'above' ? '高於' : '下跌超過 10% 至'} NT$ ${targetPrice.toLocaleString()} 時，將通知 ${email}`);
  }

  function renderAlerts() {
    if (state.alerts.length === 0) {
      dom.alertsList.innerHTML = `
        <div class="empty-alerts">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" opacity="0.3">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
          <p>目前沒有設定任何價格警示</p>
          <p class="empty-hint">搜尋航班後再來設定吧！</p>
        </div>`;
      return;
    }

    dom.alertsList.innerHTML = state.alerts
      .map(
        (a) => `
      <div class="alert-item" data-alert-id="${a.id}">
        <div class="alert-item-info">
          <div class="alert-item-route">${a.route}</div>
          <div class="alert-item-detail">
            ${a.type === 'below' ? '低於' : a.type === 'above' ? '高於' : '下跌 10% 至'}
            NT$ ${a.targetPrice.toLocaleString()} · ${a.email}
          </div>
        </div>
        <span class="alert-item-status active">監測中</span>
        <button class="alert-delete-btn" onclick="window.__deleteAlert('${a.id}')" title="刪除警示">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>`
      )
      .join('');
  }

  window.__deleteAlert = function (id) {
    state.alerts = state.alerts.filter((a) => a.id !== id);
    saveAlerts();
    renderAlerts();
    showToast('info', '已刪除警示', '價格警示已移除');
  };

  function saveAlerts() {
    localStorage.setItem('skycompare_alerts', JSON.stringify(state.alerts));
  }

  function checkPriceAlerts() {
    state.alerts.forEach((alert) => {
      if (!alert.active || !alert.destCode) return;

      const prices = generateYearlyPrices(alert.destCode);
      const currentMonth = new Date().getMonth();
      let currentPrice = prices[currentMonth];
      if (alert.tripType === 'roundtrip') {
        currentPrice = Math.round(currentPrice * 1.85 / 100) * 100;
      }

      let triggered = false;
      let message = '';

      if (alert.type === 'below' && currentPrice <= alert.targetPrice) {
        triggered = true;
        message = `目前價格 NT$ ${currentPrice.toLocaleString()} 已低於目標 NT$ ${alert.targetPrice.toLocaleString()}`;
      } else if (alert.type === 'above' && currentPrice >= alert.targetPrice) {
        triggered = true;
        message = `目前價格 NT$ ${currentPrice.toLocaleString()} 已高於目標 NT$ ${alert.targetPrice.toLocaleString()}`;
      }

      if (triggered) {
        showToast('success', `🔔 ${alert.route} 價格警示！`, message);
      }
    });
  }

  // ─── Toast Notifications ─────────────────────────────────
  function showToast(type, title, message) {
    const icons = {
      success: '✅',
      warning: '⚠️',
      error: '❌',
      info: 'ℹ️',
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type]}</span>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-message">${message}</div>
      </div>
    `;

    dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('leaving');
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }

  // ─── Resize handler for chart ────────────────────────────
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (state.yearlyPrices) renderPriceChart();
    }, 250);
  });

  // ─── Go ──────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', init);
})();
