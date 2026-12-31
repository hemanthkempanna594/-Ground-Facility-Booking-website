/* ==========================================================================
   Greenfield Commons — Community Sports Facility Booking App
   Pure Vanilla JavaScript | localStorage Persistence | Zero Backend
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    facilities: 'greenfield_facilities_v1',
    bookings: 'greenfield_bookings_v1',
  };

  const SPORTS = ['Football', 'Cricket', 'Badminton', 'Basketball', 'Tennis'];

  const SPORT_IMAGE_MAP = {
    Football: 'assets/football-ground.jpg',
    Cricket: 'assets/cricket-pitch.jpg',
    Badminton: 'assets/badminton-court.jpg',
    Basketball: 'assets/basketball-court.jpg',
    Tennis: 'assets/tennis-court.jpg',
  };

  const TIME_WINDOWS = {
    all: { start: 0, end: 24 },
    morning: { start: 6, end: 12 },
    afternoon: { start: 12, end: 17 },
    evening: { start: 17, end: 22 },
  };

  // ---------- Date & Formatting Helpers ----------

  function toLocalISODate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getTodayISO() {
    return toLocalISODate(new Date());
  }

  function getOffsetISO(daysOffset) {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    return toLocalISODate(d);
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return '—';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function formatShortDate(isoDate) {
    if (!isoDate) return '—';
    const today = getTodayISO();
    const tomorrow = getOffsetISO(1);
    if (isoDate === today) return 'Today';
    if (isoDate === tomorrow) return 'Tomorrow';
    const [y, m, d] = isoDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
  }

  function formatHour(hour) {
    const h = ((hour % 24) + 24) % 24;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const twelve = h % 12 === 0 ? 12 : h % 12;
    return `${twelve}:00 ${suffix}`;
  }

  function formatHourCompact(hour) {
    const h = ((hour % 24) + 24) % 24;
    const suffix = h >= 12 ? 'PM' : 'AM';
    const twelve = h % 12 === 0 ? 12 : h % 12;
    return `${twelve} ${suffix}`;
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return `₹${num.toLocaleString('en-IN')}`;
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateBookingRef() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'GC-';
    for (let i = 0; i < 4; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
  }

  function isBookingPast(booking) {
    const today = getTodayISO();
    if (booking.date < today) return true;
    if (booking.date > today) return false;
    const currentHour = new Date().getHours();
    return booking.endHour <= currentHour;
  }

  // ---------- Default Seed Data ----------

  function getDefaultFacilities() {
    return [
      {
        id: 'fac-football-east',
        name: 'East Meadow Football Ground',
        sport: 'Football',
        location: 'East Wing',
        surface: 'FIFA-Grade Turf',
        capacity: '11v11 Full Field',
        hourlyRate: 1200,
        openHour: 6,
        closeHour: 22,
        amenities: ['Floodlights', 'Parking', 'Drinking Water', 'Washrooms'],
        image: 'assets/football-ground.jpg',
        description: 'Full-sized synthetic football field with crisp goalposts, cushioned shock pad, and high-mast evening floodlights.',
      },
      {
        id: 'fac-cricket-heritage',
        name: 'Heritage Cricket Ground',
        sport: 'Cricket',
        location: 'South Lawn',
        surface: 'Rolled Natural Turf',
        capacity: 'Full Match Ground',
        hourlyRate: 1500,
        openHour: 6,
        closeHour: 20,
        amenities: ['Pavilion', 'Parking', 'Drinking Water', 'First Aid'],
        image: 'assets/cricket-pitch.jpg',
        description: 'Manicured central turf wicket surrounded by a fast green outfield, shaded brick pavilion, and perimeter seating.',
      },
      {
        id: 'fac-cricket-nets',
        name: 'Practice Cricket Nets (A & B)',
        sport: 'Cricket',
        location: 'South Lawn',
        surface: 'Astroturf Matting',
        capacity: '2 Enclosed Lanes',
        hourlyRate: 350,
        openHour: 6,
        closeHour: 21,
        amenities: ['Floodlights', 'Drinking Water', 'Equipment'],
        image: 'assets/cricket-nets.jpg',
        description: 'Dual enclosed practice lanes with wooden stumps, marked bowling creases, and high safety netting for drills.',
      },
      {
        id: 'fac-badminton-1',
        name: 'Indoor Hall — Badminton Court 1',
        sport: 'Badminton',
        location: 'Community Pavilion',
        surface: 'BWF Synthetic Mat',
        capacity: 'Singles / Doubles',
        hourlyRate: 350,
        openHour: 6,
        closeHour: 22,
        amenities: ['Indoor AC', 'Washrooms', 'Drinking Water', 'Equipment'],
        image: 'assets/badminton-court.jpg',
        description: 'Climate-controlled indoor court featuring glare-free overhead LEDs, acoustic wall panels, and pro-grip mats.',
      },
      {
        id: 'fac-badminton-2',
        name: 'Indoor Hall — Badminton Court 2',
        sport: 'Badminton',
        location: 'Community Pavilion',
        surface: 'BWF Synthetic Mat',
        capacity: 'Singles / Doubles',
        hourlyRate: 300,
        openHour: 6,
        closeHour: 22,
        amenities: ['Indoor AC', 'Washrooms', 'Parking'],
        image: 'assets/badminton-court.jpg',
        description: 'Bright tournament-dimension court ideal for casual rallies, evening leagues, and coaching sessions.',
      },
      {
        id: 'fac-basketball-lake',
        name: 'Lakeside Basketball Court',
        sport: 'Basketball',
        location: 'West Park',
        surface: 'All-Weather Acrylic',
        capacity: 'Full Court (5v5)',
        hourlyRate: 500,
        openHour: 6,
        closeHour: 22,
        amenities: ['Floodlights', 'Drinking Water', 'Parking'],
        image: 'assets/basketball-court.jpg',
        description: 'Shaded outdoor court in matte forest green and clay acrylic with tempered glass backboards and spectator benches.',
      },
      {
        id: 'fac-tennis-clay',
        name: 'Clay Court — Tennis Arena',
        sport: 'Tennis',
        location: 'North Garden',
        surface: 'Red Clay Surface',
        capacity: 'Singles / Doubles',
        hourlyRate: 600,
        openHour: 6,
        closeHour: 21,
        amenities: ['Floodlights', 'Parking', 'Drinking Water', 'First Aid'],
        image: 'assets/tennis-court.jpg',
        description: 'Freshly swept red clay court enclosed with green windscreen fencing and calm park canopy shade.',
      },
      {
        id: 'fac-football-7s',
        name: 'West Cage 7-a-Side Turf',
        sport: 'Football',
        location: 'West Park',
        surface: 'Synthetic Astro',
        capacity: '7v7 Small-Sided',
        hourlyRate: 800,
        openHour: 6,
        closeHour: 22,
        amenities: ['Floodlights', 'Equipment', 'Parking', 'Drinking Water'],
        image: 'assets/football-ground.jpg',
        description: 'Fast-paced 7-a-side pitch popular for weekday evening kickabouts, corporate games, and youth clinics.',
      },
    ];
  }

  function getDefaultBookings() {
    const today = getTodayISO();
    const tomorrow = getOffsetISO(1);
    const dayAfter = getOffsetISO(2);
    const yesterday = getOffsetISO(-1);
    const currentHour = new Date().getHours();

    // Place today's sample booking in a future evening slot if possible
    const footballTodayDate = currentHour < 18 ? today : tomorrow;
    const footballTodayStart = currentHour < 18 ? 19 : 18;

    return [
      {
        id: 'GC-4821',
        facilityId: 'fac-football-east',
        facilityName: 'East Meadow Football Ground',
        sport: 'Football',
        location: 'East Wing',
        image: 'assets/football-ground.jpg',
        date: footballTodayDate,
        startHour: footballTodayStart,
        endHour: footballTodayStart + 2,
        duration: 2,
        totalPrice: 2400,
        userName: 'Rohan Sharma',
        contact: 'rohan.s@example.com',
        notes: 'Neighborhood 9v9 friendly match',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'GC-7194',
        facilityId: 'fac-badminton-1',
        facilityName: 'Indoor Hall — Badminton Court 1',
        sport: 'Badminton',
        location: 'Community Pavilion',
        image: 'assets/badminton-court.jpg',
        date: tomorrow,
        startHour: 7,
        endHour: 8,
        duration: 1,
        totalPrice: 350,
        userName: 'Ananya Rao',
        contact: '98201 44510',
        notes: 'Morning doubles session',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'GC-5302',
        facilityId: 'fac-tennis-clay',
        facilityName: 'Clay Court — Tennis Arena',
        sport: 'Tennis',
        location: 'North Garden',
        image: 'assets/tennis-court.jpg',
        date: dayAfter,
        startHour: 17,
        endHour: 18,
        duration: 1,
        totalPrice: 600,
        userName: 'Kabir Nair',
        contact: 'kabir.nair@example.com',
        notes: 'Bring practice balls',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'GC-2049',
        facilityId: 'fac-cricket-nets',
        facilityName: 'Practice Cricket Nets (A & B)',
        sport: 'Cricket',
        location: 'South Lawn',
        image: 'assets/cricket-nets.jpg',
        date: yesterday,
        startHour: 16,
        endHour: 18,
        duration: 2,
        totalPrice: 700,
        userName: 'Dev Patel',
        contact: '98900 11223',
        notes: 'Batting net session',
        status: 'confirmed',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
    ];
  }

  // ---------- Storage Layer ----------

  function safeLoad(key, fallbackFn) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        const seed = fallbackFn();
        localStorage.setItem(key, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallbackFn();
    } catch (err) {
      return fallbackFn();
    }
  }

  function safeSave(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      showToast('Could not save changes to localStorage (storage may be full).', 'error');
    }
  }

  // ---------- Application State ----------

  const state = {
    view: 'explore',
    facilities: safeLoad(STORAGE_KEYS.facilities, getDefaultFacilities),
    bookings: safeLoad(STORAGE_KEYS.bookings, getDefaultBookings),
    filters: {
      search: '',
      sport: 'All',
      date: getTodayISO(),
      window: 'all',
      availableOnly: false,
    },
    bookingTab: 'upcoming',
    adminTab: 'facilities',
    adminBookingFilter: 'all',
    modal: {
      facilityId: null,
      date: getTodayISO(),
      duration: 1,
      startHour: null,
    },
    confirmCallback: null,
  };

  // ---------- Availability & Conflict Engine ----------

  function intervalsOverlap(startA, endA, startB, endB) {
    return startA < endB && endA > startB;
  }

  function getActiveBookingsFor(facilityId, dateISO) {
    return state.bookings.filter(
      (b) => b.facilityId === facilityId && b.date === dateISO && b.status === 'confirmed'
    );
  }

  function hasConflict(facilityId, dateISO, startHour, duration) {
    const endHour = startHour + duration;
    const existing = getActiveBookingsFor(facilityId, dateISO);
    return existing.some((b) => intervalsOverlap(startHour, endHour, b.startHour, b.endHour));
  }

  function isHourBooked(facilityId, dateISO, hour) {
    return getActiveBookingsFor(facilityId, dateISO).some(
      (b) => hour >= b.startHour && hour < b.endHour
    );
  }

  function isHourPast(dateISO, hour) {
    const today = getTodayISO();
    if (dateISO < today) return true;
    if (dateISO > today) return false;
    return hour <= new Date().getHours();
  }

  function getSlotStatus(facility, dateISO, hour, duration) {
    if (isHourPast(dateISO, hour)) {
      return { state: 'past', selectable: false, label: 'Passed' };
    }
    if (isHourBooked(facility.id, dateISO, hour)) {
      return { state: 'booked', selectable: false, label: 'Booked' };
    }
    if (hour + duration > facility.closeHour) {
      return { state: 'unavailable', selectable: false, label: 'Past close' };
    }
    if (hasConflict(facility.id, dateISO, hour, duration)) {
      return { state: 'unavailable', selectable: false, label: 'Clashes' };
    }
    return { state: 'available', selectable: true, label: 'Open' };
  }

  function countOpenSlots(facility, dateISO, windowKey = 'all') {
    const win = TIME_WINDOWS[windowKey] || TIME_WINDOWS.all;
    const start = Math.max(facility.openHour, win.start);
    const end = Math.min(facility.closeHour, win.end);
    let open = 0;
    for (let h = start; h < end; h++) {
      if (!isHourPast(dateISO, h) && !isHourBooked(facility.id, dateISO, h)) {
        open++;
      }
    }
    return open;
  }

  function getTotalOpenSlotsToday() {
    const today = getTodayISO();
    return state.facilities.reduce((sum, fac) => sum + countOpenSlots(fac, today, 'all'), 0);
  }

  function getUpcomingBookings() {
    return state.bookings.filter((b) => b.status === 'confirmed' && !isBookingPast(b));
  }

  // ---------- DOM Cache ----------

  const el = {
    navLinks: document.querySelectorAll('.nav-link'),
    navBookingBadge: document.getElementById('nav-booking-badge'),
    views: {
      explore: document.getElementById('view-explore'),
      bookings: document.getElementById('view-bookings'),
      admin: document.getElementById('view-admin'),
    },
    headerBookCta: document.getElementById('header-book-cta'),
    heroBrowseBtn: document.getElementById('hero-browse-btn'),
    metricFacilities: document.getElementById('metric-total-facilities'),
    metricOpenSlots: document.getElementById('metric-open-slots'),
    metricMyBookings: document.getElementById('metric-my-bookings'),
    resultsSummary: document.getElementById('results-summary'),
    clearFiltersBtn: document.getElementById('clear-filters-btn'),
    emptyResetBtn: document.getElementById('empty-reset-btn'),
    searchInput: document.getElementById('search-input'),
    filterDate: document.getElementById('filter-date'),
    filterWindow: document.getElementById('filter-window'),
    filterAvailableOnly: document.getElementById('filter-available-only'),
    sportChips: document.getElementById('sport-chips'),
    facilityGrid: document.getElementById('facility-grid'),
    exploreEmpty: document.getElementById('explore-empty'),

    bookingTabs: document.querySelectorAll('[data-booking-tab]'),
    countUpcoming: document.getElementById('count-upcoming'),
    countPast: document.getElementById('count-past'),
    countCancelled: document.getElementById('count-cancelled'),
    bookingsList: document.getElementById('bookings-list'),
    bookingsEmpty: document.getElementById('bookings-empty'),
    bookingsEmptyTitle: document.getElementById('bookings-empty-title'),
    bookingsEmptyText: document.getElementById('bookings-empty-text'),

    adminStatFacilities: document.getElementById('admin-stat-facilities'),
    adminStatBookings: document.getElementById('admin-stat-bookings'),
    adminStatSports: document.getElementById('admin-stat-sports'),
    adminStatRevenue: document.getElementById('admin-stat-revenue'),
    adminTabs: document.querySelectorAll('[data-admin-tab]'),
    adminCountReservations: document.getElementById('admin-count-reservations'),
    adminPaneFacilities: document.getElementById('admin-pane-facilities'),
    adminPaneReservations: document.getElementById('admin-pane-reservations'),
    adminVenueCount: document.getElementById('admin-venue-count'),
    adminFacilityList: document.getElementById('admin-facility-list'),
    addFacilityForm: document.getElementById('add-facility-form'),
    facOpen: document.getElementById('fac-open'),
    facClose: document.getElementById('fac-close'),
    adminFormError: document.getElementById('admin-form-error'),
    adminBookingFilter: document.getElementById('admin-booking-filter'),
    adminBookingsTbody: document.getElementById('admin-bookings-tbody'),
    adminBookingsEmpty: document.getElementById('admin-bookings-empty'),
    resetDemoBtn: document.getElementById('reset-demo-btn'),

    bookingModal: document.getElementById('booking-modal'),
    bookingModalClose: document.getElementById('booking-modal-close'),
    bookingFormView: document.getElementById('booking-form-view'),
    bookingSuccessView: document.getElementById('booking-success-view'),
    bookingForm: document.getElementById('booking-form'),
    bmImage: document.getElementById('bm-image'),
    bmSport: document.getElementById('bm-sport'),
    bmTitle: document.getElementById('booking-modal-title'),
    bmMeta: document.getElementById('bm-meta'),
    bmDesc: document.getElementById('bm-desc'),
    bmAmenities: document.getElementById('bm-amenities'),
    bmDate: document.getElementById('bm-date'),
    bmDurationBtns: document.querySelectorAll('#bm-duration .seg-btn'),
    bmSlotGrid: document.getElementById('bm-slot-grid'),
    bmSlotHint: document.getElementById('bm-slot-hint'),
    bmName: document.getElementById('bm-name'),
    bmContact: document.getElementById('bm-contact'),
    bmNotes: document.getElementById('bm-notes'),
    bmError: document.getElementById('bm-error'),
    bmCancelBtn: document.getElementById('bm-cancel-btn'),
    bmSubmitBtn: document.getElementById('bm-submit-btn'),
    sumDate: document.getElementById('sum-date'),
    sumTime: document.getElementById('sum-time'),
    sumDuration: document.getElementById('sum-duration'),
    sumTotal: document.getElementById('sum-total'),
    bsDetails: document.getElementById('booking-success-details'),
    bsDoneBtn: document.getElementById('bs-done-btn'),
    bsViewBookingsBtn: document.getElementById('bs-view-bookings-btn'),

    confirmModal: document.getElementById('confirm-modal'),
    confirmTitle: document.getElementById('confirm-modal-title'),
    confirmMessage: document.getElementById('confirm-modal-message'),
    confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
    confirmOkBtn: document.getElementById('confirm-ok-btn'),

    toastRegion: document.getElementById('toast-region'),
  };

  // ---------- Toast & Confirm Modal ----------

  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', 'status');
    toast.textContent = message;
    el.toastRegion.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(() => toast.remove(), 200);
    }, 3400);
  }

  function openConfirm({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', onConfirm }) {
    el.confirmTitle.textContent = title;
    el.confirmMessage.textContent = message;
    el.confirmOkBtn.textContent = confirmLabel;
    el.confirmCancelBtn.textContent = cancelLabel;
    state.confirmCallback = onConfirm;
    el.confirmModal.hidden = false;
    updateBodyScrollLock();
    el.confirmCancelBtn.focus();
  }

  function closeConfirm() {
    el.confirmModal.hidden = true;
    state.confirmCallback = null;
    updateBodyScrollLock();
  }

  function updateBodyScrollLock() {
    const anyOpen = !el.bookingModal.hidden || !el.confirmModal.hidden;
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  // ---------- Router ----------

  function resolveViewFromHash() {
    const raw = (window.location.hash || '#explore').replace('#', '').toLowerCase();
    if (raw === 'bookings' || raw === 'admin' || raw === 'explore') {
      return raw;
    }
    return 'explore';
  }

  function switchView(viewName) {
    state.view = viewName;
    Object.entries(el.views).forEach(([key, section]) => {
      const active = key === viewName;
      section.hidden = !active;
      section.classList.toggle('active', active);
    });
    el.navLinks.forEach((link) => {
      link.classList.toggle('active', link.dataset.view === viewName);
    });
    renderAll();
  }

  // ---------- Rendering ----------

  function renderHeaderAndMetrics() {
    const upcomingCount = getUpcomingBookings().length;
    el.navBookingBadge.textContent = upcomingCount;
    el.navBookingBadge.hidden = upcomingCount === 0;

    el.metricFacilities.textContent = state.facilities.length;
    el.metricOpenSlots.textContent = getTotalOpenSlotsToday();
    el.metricMyBookings.textContent = upcomingCount;
  }

  function renderSportChips() {
    const counts = { All: state.facilities.length };
    SPORTS.forEach((s) => { counts[s] = 0; });
    state.facilities.forEach((fac) => {
      counts[fac.sport] = (counts[fac.sport] || 0) + 1;
    });

    const items = ['All', ...SPORTS];
    el.sportChips.innerHTML = items
      .map((sport) => {
        const label = sport === 'All' ? 'All Sports' : sport;
        const active = state.filters.sport === sport;
        return `
          <button type="button" class="sport-chip ${active ? 'active' : ''}"
            role="tab" aria-selected="${active}" data-sport="${escapeHtml(sport)}">
            <span>${escapeHtml(label)}</span>
            <span class="chip-count">${counts[sport] || 0}</span>
          </button>
        `;
      })
      .join('');
  }

  function getFilteredFacilities() {
    const query = state.filters.search.trim().toLowerCase();
    return state.facilities.filter((fac) => {
      if (state.filters.sport !== 'All' && fac.sport !== state.filters.sport) {
        return false;
      }
      if (query) {
        const haystack = `${fac.name} ${fac.sport} ${fac.location} ${fac.surface} ${fac.capacity} ${fac.amenities.join(' ')}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (state.filters.availableOnly) {
        const open = countOpenSlots(fac, state.filters.date, state.filters.window);
        if (open === 0) return false;
      }
      return true;
    });
  }

  function hasActiveFilters() {
    return Boolean(
      state.filters.search.trim() ||
      state.filters.sport !== 'All' ||
      state.filters.date !== getTodayISO() ||
      state.filters.window !== 'all' ||
      state.filters.availableOnly
    );
  }

  function renderFacilityGrid() {
    const filtered = getFilteredFacilities();
    const dateLabel = formatShortDate(state.filters.date);

    el.clearFiltersBtn.hidden = !hasActiveFilters();
    el.resultsSummary.textContent = filtered.length === state.facilities.length
      ? `Showing all ${filtered.length} community venues for ${dateLabel}.`
      : `Showing ${filtered.length} of ${state.facilities.length} venues for ${dateLabel}.`;

    if (filtered.length === 0) {
      el.facilityGrid.innerHTML = '';
      el.exploreEmpty.hidden = false;
      return;
    }

    el.exploreEmpty.hidden = true;
    el.facilityGrid.innerHTML = filtered
      .map((fac) => {
        const openCount = countOpenSlots(fac, state.filters.date, state.filters.window);
        let pillClass = 'open';
        let pillText = `${openCount} open`;
        if (openCount === 0) {
          pillClass = 'full';
          pillText = 'Fully booked';
        } else if (openCount <= 3) {
          pillClass = 'limited';
          pillText = `${openCount} left`;
        }

        const shownAmenities = fac.amenities.slice(0, 3);
        const extraAmenities = fac.amenities.length - shownAmenities.length;

        return `
          <article class="facility-card" data-facility-id="${escapeHtml(fac.id)}">
            <div class="card-media">
              <img src="${escapeHtml(fac.image)}" alt="${escapeHtml(fac.name)}" loading="lazy">
              <span class="sport-tag on-image">${escapeHtml(fac.sport)}</span>
              <span class="availability-pill ${pillClass}">${escapeHtml(pillText)}</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">${escapeHtml(fac.name)}</h3>
              <p class="card-meta">${escapeHtml(fac.location)} · ${escapeHtml(fac.surface)} · ${escapeHtml(fac.capacity)}</p>
              <p class="card-desc">${escapeHtml(fac.description)}</p>
              <div class="card-amenities">
                ${shownAmenities.map((a) => `<span class="amenity-tag">${escapeHtml(a)}</span>`).join('')}
                ${extraAmenities > 0 ? `<span class="amenity-tag">+${extraAmenities}</span>` : ''}
              </div>
              <div class="card-footer">
                <div class="card-price">
                  <span class="price-amount">${formatCurrency(fac.hourlyRate)}</span>
                  <span class="price-unit">/ hr</span>
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-action="book" data-id="${escapeHtml(fac.id)}">
                  Book Slot
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderBookingsView() {
    const upcoming = state.bookings
      .filter((b) => b.status === 'confirmed' && !isBookingPast(b))
      .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);

    const past = state.bookings
      .filter((b) => b.status === 'confirmed' && isBookingPast(b))
      .sort((a, b) => b.date.localeCompare(a.date) || b.startHour - a.startHour);

    const cancelled = state.bookings
      .filter((b) => b.status === 'cancelled')
      .sort((a, b) => b.date.localeCompare(a.date) || b.startHour - a.startHour);

    el.countUpcoming.textContent = upcoming.length;
    el.countPast.textContent = past.length;
    el.countCancelled.textContent = cancelled.length;

    el.bookingTabs.forEach((tab) => {
      const active = tab.dataset.bookingTab === state.bookingTab;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active);
    });

    let items = upcoming;
    let statusLabel = 'Confirmed';
    let statusClass = 'confirmed';
    if (state.bookingTab === 'past') {
      items = past;
      statusLabel = 'Completed';
      statusClass = 'completed';
    } else if (state.bookingTab === 'cancelled') {
      items = cancelled;
      statusLabel = 'Cancelled';
      statusClass = 'cancelled';
    }

    if (items.length === 0) {
      el.bookingsList.innerHTML = '';
      el.bookingsEmpty.hidden = false;
      const emptyCopy = {
        upcoming: ['No upcoming bookings yet', 'Browse our available grounds and courts to reserve your next session.'],
        past: ['No past bookings yet', 'Completed reservations will automatically appear here after their slot ends.'],
        cancelled: ['No cancelled bookings', 'Cancelled reservations are logged here for your reference.'],
      }[state.bookingTab];
      el.bookingsEmptyTitle.textContent = emptyCopy[0];
      el.bookingsEmptyText.textContent = emptyCopy[1];
      return;
    }

    el.bookingsEmpty.hidden = true;
    el.bookingsList.innerHTML = items
      .map((b) => {
        const facExists = state.facilities.some((f) => f.id === b.facilityId);
        const timeRange = `${formatHour(b.startHour)} – ${formatHour(b.endHour)}`;
        return `
          <article class="booking-card ${b.status === 'cancelled' ? 'cancelled' : ''}">
            <div class="booking-thumb">
              <img src="${escapeHtml(b.image || SPORT_IMAGE_MAP[b.sport] || 'assets/sports-hero.jpg')}" alt="${escapeHtml(b.facilityName)}" loading="lazy">
            </div>
            <div>
              <div class="booking-info-top">
                <span class="status-pill ${statusClass}">${statusLabel}</span>
                <span class="sport-tag">${escapeHtml(b.sport)}</span>
                <span class="booking-ref">${escapeHtml(b.id)}</span>
              </div>
              <h3 class="booking-facility-name">${escapeHtml(b.facilityName)}</h3>
              <div class="booking-details-grid">
                <span><strong>Date:</strong> ${escapeHtml(formatDisplayDate(b.date))}</span>
                <span><strong>Time:</strong> ${escapeHtml(timeRange)} (${b.duration} hr${b.duration > 1 ? 's' : ''})</span>
                <span><strong>Booked by:</strong> ${escapeHtml(b.userName)}</span>
              </div>
              ${b.notes ? `<p class="booking-note">Note: ${escapeHtml(b.notes)}</p>` : ''}
            </div>
            <div class="booking-actions">
              <span class="booking-amount">${formatCurrency(b.totalPrice)}</span>
              <div class="booking-btn-row">
                ${state.bookingTab === 'upcoming'
                  ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="cancel-booking" data-id="${escapeHtml(b.id)}">Cancel</button>`
                  : ''}
                ${state.bookingTab !== 'upcoming' && facExists
                  ? `<button type="button" class="btn btn-secondary btn-sm" data-action="book" data-id="${escapeHtml(b.facilityId)}">Book again</button>`
                  : ''}
                ${state.bookingTab === 'cancelled'
                  ? `<button type="button" class="btn btn-ghost btn-sm" data-action="delete-booking" data-id="${escapeHtml(b.id)}">Remove</button>`
                  : ''}
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderAdminView() {
    const confirmedBookings = state.bookings.filter((b) => b.status === 'confirmed');
    const revenue = confirmedBookings.reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
    const uniqueSports = new Set(state.facilities.map((f) => f.sport)).size;

    el.adminStatFacilities.textContent = state.facilities.length;
    el.adminStatBookings.textContent = getUpcomingBookings().length;
    el.adminStatSports.textContent = uniqueSports;
    el.adminStatRevenue.textContent = formatCurrency(revenue);
    el.adminCountReservations.textContent = state.bookings.length;
    el.adminVenueCount.textContent = `${state.facilities.length} listing${state.facilities.length === 1 ? '' : 's'}`;

    el.adminTabs.forEach((tab) => {
      const active = tab.dataset.adminTab === state.adminTab;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active);
    });
    el.adminPaneFacilities.hidden = state.adminTab !== 'facilities';
    el.adminPaneReservations.hidden = state.adminTab !== 'reservations';

    // Facility management list
    if (state.facilities.length === 0) {
      el.adminFacilityList.innerHTML = `<div class="empty-state compact"><p>No facilities yet. Add your first venue using the form.</p></div>`;
    } else {
      el.adminFacilityList.innerHTML = state.facilities
        .map((fac) => {
          const activeCount = state.bookings.filter(
            (b) => b.facilityId === fac.id && b.status === 'confirmed' && !isBookingPast(b)
          ).length;
          return `
            <div class="admin-fac-row">
              <div class="admin-fac-thumb">
                <img src="${escapeHtml(fac.image)}" alt="${escapeHtml(fac.name)}" loading="lazy">
              </div>
              <div>
                <div class="admin-fac-title">${escapeHtml(fac.name)}</div>
                <div class="admin-fac-meta">
                  ${escapeHtml(fac.sport)} · ${escapeHtml(fac.location)} · ${formatCurrency(fac.hourlyRate)}/hr · ${formatHourCompact(fac.openHour)}–${formatHourCompact(fac.closeHour)}
                  ${activeCount > 0 ? ` · ${activeCount} upcoming` : ''}
                </div>
              </div>
              <button type="button" class="btn btn-danger-outline btn-sm" data-action="remove-facility" data-id="${escapeHtml(fac.id)}">
                Remove
              </button>
            </div>
          `;
        })
        .join('');
    }

    // All bookings table
    const filtered = state.bookings
      .filter((b) => state.adminBookingFilter === 'all' || b.status === state.adminBookingFilter)
      .sort((a, b) => b.date.localeCompare(a.date) || b.startHour - a.startHour);

    if (filtered.length === 0) {
      el.adminBookingsTbody.innerHTML = '';
      el.adminBookingsEmpty.hidden = false;
    } else {
      el.adminBookingsEmpty.hidden = true;
      el.adminBookingsTbody.innerHTML = filtered
        .map((b) => {
          const isPast = b.status === 'confirmed' && isBookingPast(b);
          const badgeClass = b.status === 'cancelled' ? 'cancelled' : isPast ? 'completed' : 'confirmed';
          const badgeText = b.status === 'cancelled' ? 'Cancelled' : isPast ? 'Completed' : 'Confirmed';
          return `
            <tr>
              <td><span class="booking-ref">${escapeHtml(b.id)}</span></td>
              <td>
                <strong>${escapeHtml(b.facilityName)}</strong>
                <span class="table-sub">${escapeHtml(b.sport)} · ${escapeHtml(b.location)}</span>
              </td>
              <td>
                ${escapeHtml(formatDisplayDate(b.date))}
                <span class="table-sub">${escapeHtml(formatHour(b.startHour))} – ${escapeHtml(formatHour(b.endHour))}</span>
              </td>
              <td>
                ${escapeHtml(b.userName)}
                <span class="table-sub">${escapeHtml(b.contact)}</span>
              </td>
              <td><strong>${formatCurrency(b.totalPrice)}</strong></td>
              <td><span class="status-pill ${badgeClass}">${badgeText}</span></td>
              <td>
                ${b.status === 'confirmed' && !isPast
                  ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="cancel-booking" data-id="${escapeHtml(b.id)}">Cancel</button>`
                  : `<button type="button" class="btn btn-ghost btn-sm" data-action="delete-booking" data-id="${escapeHtml(b.id)}">Delete</button>`}
              </td>
            </tr>
          `;
        })
        .join('');
    }
  }

  function renderAll() {
    renderHeaderAndMetrics();
    renderSportChips();
    renderFacilityGrid();
    renderBookingsView();
    renderAdminView();
  }

  // ---------- Booking Modal ----------

  function populateAdminHourSelects() {
    let openHtml = '';
    let closeHtml = '';
    for (let h = 5; h <= 21; h++) {
      openHtml += `<option value="${h}" ${h === 6 ? 'selected' : ''}>${formatHour(h)}</option>`;
    }
    for (let h = 7; h <= 23; h++) {
      closeHtml += `<option value="${h}" ${h === 22 ? 'selected' : ''}>${formatHour(h)}</option>`;
    }
    el.facOpen.innerHTML = openHtml;
    el.facClose.innerHTML = closeHtml;
  }

  function openBookingModal(facilityId) {
    const facility = state.facilities.find((f) => f.id === facilityId);
    if (!facility) {
      showToast('This facility is no longer available.', 'error');
      return;
    }

    const defaultDate = state.filters.date >= getTodayISO() ? state.filters.date : getTodayISO();
    state.modal = {
      facilityId: facility.id,
      date: defaultDate,
      duration: 1,
      startHour: null,
    };

    el.bookingFormView.hidden = false;
    el.bookingSuccessView.hidden = true;
    el.bmError.hidden = true;
    el.bookingForm.reset();

    el.bmImage.src = facility.image;
    el.bmImage.alt = facility.name;
    el.bmSport.textContent = facility.sport;
    el.bmTitle.textContent = facility.name;
    el.bmMeta.textContent = `${facility.location} · ${facility.surface} · ${facility.capacity}`;
    el.bmDesc.textContent = facility.description;
    el.bmAmenities.innerHTML = facility.amenities
      .map((a) => `<span class="amenity-tag">${escapeHtml(a)}</span>`)
      .join('');

    el.bmDate.min = getTodayISO();
    el.bmDate.value = defaultDate;

    el.bmDurationBtns.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.duration) === 1);
    });

    renderModalSlots();
    updateModalSummary();

    el.bookingModal.hidden = false;
    updateBodyScrollLock();
  }

  function closeBookingModal() {
    el.bookingModal.hidden = true;
    state.modal.facilityId = null;
    updateBodyScrollLock();
  }

  function renderModalSlots() {
    const facility = state.facilities.find((f) => f.id === state.modal.facilityId);
    if (!facility) return;

    const { date, duration, startHour } = state.modal;

    // Validate previously selected startHour still fits with new date/duration
    if (startHour !== null) {
      const check = getSlotStatus(facility, date, startHour, duration);
      if (!check.selectable) {
        state.modal.startHour = null;
      }
    }

    let html = '';
    let availableCount = 0;

    for (let h = facility.openHour; h < facility.closeHour; h++) {
      const status = getSlotStatus(facility, date, h, duration);
      if (status.selectable) availableCount++;

      const isSelected = state.modal.startHour === h;
      const inRange =
        state.modal.startHour !== null &&
        h > state.modal.startHour &&
        h < state.modal.startHour + duration;

      const classes = ['slot-btn'];
      if (isSelected) classes.push('selected');
      else if (inRange) classes.push('in-range');
      else if (status.state === 'booked') classes.push('booked');
      else if (status.state === 'past' || status.state === 'unavailable') classes.push('unavailable');

      const labelText = isSelected ? 'Start' : inRange ? 'Included' : status.label;

      html += `
        <button type="button"
          class="${classes.join(' ')}"
          data-hour="${h}"
          ${!status.selectable && !inRange ? 'disabled' : ''}
          aria-pressed="${isSelected}"
          title="${formatHour(h)} – ${labelText}">
          <span>${formatHour(h)}</span>
          <span class="slot-state">${labelText}</span>
        </button>
      `;
    }

    el.bmSlotGrid.innerHTML = html;

    if (availableCount === 0) {
      el.bmSlotHint.textContent =
        date === getTodayISO()
          ? `No ${duration}-hour slots remain today. Try picking tomorrow or a shorter duration.`
          : `No ${duration}-hour slots are open on this date. Try another day or duration.`;
    } else if (state.modal.startHour !== null) {
      el.bmSlotHint.textContent = `Selected ${formatHour(state.modal.startHour)} – ${formatHour(state.modal.startHour + duration)}. No conflicts found.`;
    } else {
      el.bmSlotHint.textContent = `${availableCount} start time${availableCount === 1 ? '' : 's'} available for a ${duration}-hour booking.`;
    }
  }

  function updateModalSummary() {
    const facility = state.facilities.find((f) => f.id === state.modal.facilityId);
    if (!facility) return;

    el.sumDate.textContent = formatDisplayDate(state.modal.date);
    el.sumDuration.textContent = `${state.modal.duration} hr${state.modal.duration > 1 ? 's' : ''}`;
    el.sumTime.textContent =
      state.modal.startHour !== null
        ? `${formatHour(state.modal.startHour)} – ${formatHour(state.modal.startHour + state.modal.duration)}`
        : 'Select a slot';
    el.sumTotal.textContent = formatCurrency(facility.hourlyRate * state.modal.duration);
  }

  function handleBookingSubmit(e) {
    e.preventDefault();
    el.bmError.hidden = true;

    const facility = state.facilities.find((f) => f.id === state.modal.facilityId);
    if (!facility) {
      showBookingError('Facility no longer exists.');
      return;
    }

    const { date, duration, startHour } = state.modal;
    const userName = el.bmName.value.trim();
    const contact = el.bmContact.value.trim();
    const notes = el.bmNotes.value.trim();

    if (!date || date < getTodayISO()) {
      showBookingError('Please choose today or a future date.');
      return;
    }
    if (startHour === null) {
      showBookingError('Please select an available start time slot.');
      return;
    }
    if (!userName) {
      showBookingError('Please enter your full name.');
      el.bmName.focus();
      return;
    }
    if (!contact) {
      showBookingError('Please enter a phone number or email address.');
      el.bmContact.focus();
      return;
    }

    // Strict final conflict check right before saving
    const finalStatus = getSlotStatus(facility, date, startHour, duration);
    if (!finalStatus.selectable) {
      renderModalSlots();
      showBookingError('That time slot is no longer available due to a conflict. Please choose another.');
      return;
    }

    const newBooking = {
      id: generateBookingRef(),
      facilityId: facility.id,
      facilityName: facility.name,
      sport: facility.sport,
      location: facility.location,
      image: facility.image,
      date,
      startHour,
      endHour: startHour + duration,
      duration,
      totalPrice: facility.hourlyRate * duration,
      userName,
      contact,
      notes,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
    };

    state.bookings.unshift(newBooking);
    safeSave(STORAGE_KEYS.bookings, state.bookings);
    renderAll();

    // Show confirmation state inside modal
    el.bsDetails.innerHTML = `
      <div class="summary-row"><span>Reference ID</span><strong>${escapeHtml(newBooking.id)}</strong></div>
      <div class="summary-row"><span>Facility</span><strong>${escapeHtml(newBooking.facilityName)}</strong></div>
      <div class="summary-row"><span>Date</span><strong>${escapeHtml(formatDisplayDate(newBooking.date))}</strong></div>
      <div class="summary-row"><span>Time</span><strong>${escapeHtml(formatHour(newBooking.startHour))} – ${escapeHtml(formatHour(newBooking.endHour))}</strong></div>
      <div class="summary-row"><span>Booked by</span><strong>${escapeHtml(newBooking.userName)}</strong></div>
      <div class="summary-row summary-total"><span>Total</span><strong>${formatCurrency(newBooking.totalPrice)}</strong></div>
    `;
    el.bookingFormView.hidden = true;
    el.bookingSuccessView.hidden = false;
    showToast(`Reserved ${facility.name} (${newBooking.id})`, 'success');
  }

  function showBookingError(msg) {
    el.bmError.textContent = msg;
    el.bmError.hidden = false;
  }

  // ---------- Actions ----------

  function promptCancelBooking(bookingId) {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    openConfirm({
      title: 'Cancel reservation?',
      message: `Release ${booking.facilityName} on ${formatDisplayDate(booking.date)} (${formatHour(booking.startHour)} – ${formatHour(booking.endHour)})? This slot will immediately reopen for others.`,
      confirmLabel: 'Yes, cancel booking',
      cancelLabel: 'Keep reservation',
      onConfirm: () => {
        booking.status = 'cancelled';
        safeSave(STORAGE_KEYS.bookings, state.bookings);
        renderAll();
        showToast(`Cancelled booking ${booking.id}. Slot is now open.`, 'default');
      },
    });
  }

  function promptDeleteBooking(bookingId) {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    openConfirm({
      title: 'Remove booking record?',
      message: `Permanently delete ${booking.id} (${booking.facilityName}) from local history?`,
      confirmLabel: 'Delete record',
      cancelLabel: 'Keep',
      onConfirm: () => {
        state.bookings = state.bookings.filter((b) => b.id !== bookingId);
        safeSave(STORAGE_KEYS.bookings, state.bookings);
        renderAll();
        showToast(`Removed record ${bookingId}.`);
      },
    });
  }

  function promptRemoveFacility(facilityId) {
    const facility = state.facilities.find((f) => f.id === facilityId);
    if (!facility) return;

    const upcoming = state.bookings.filter(
      (b) => b.facilityId === facilityId && b.status === 'confirmed' && !isBookingPast(b)
    );

    const extraNote =
      upcoming.length > 0
        ? ` It currently has ${upcoming.length} upcoming reservation${upcoming.length > 1 ? 's' : ''}, which will be marked cancelled.`
        : '';

    openConfirm({
      title: `Remove ${facility.name}?`,
      message: `This facility will be removed from the public listing immediately.${extraNote}`,
      confirmLabel: 'Remove facility',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        state.facilities = state.facilities.filter((f) => f.id !== facilityId);
        state.bookings.forEach((b) => {
          if (b.facilityId === facilityId && b.status === 'confirmed' && !isBookingPast(b)) {
            b.status = 'cancelled';
          }
        });
        safeSave(STORAGE_KEYS.facilities, state.facilities);
        safeSave(STORAGE_KEYS.bookings, state.bookings);
        renderAll();
        showToast(`Removed ${facility.name}.`);
      },
    });
  }

  function handleAddFacility(e) {
    e.preventDefault();
    el.adminFormError.hidden = true;

    const name = document.getElementById('fac-name').value.trim();
    const sport = document.getElementById('fac-sport').value;
    const rate = Number(document.getElementById('fac-rate').value);
    const location = document.getElementById('fac-location').value.trim();
    const surface = document.getElementById('fac-surface').value.trim();
    const capacity = document.getElementById('fac-capacity').value.trim() || 'Standard';
    const openHour = Number(el.facOpen.value);
    const closeHour = Number(el.facClose.value);
    const imagePreset = document.getElementById('fac-image-preset').value;
    const description =
      document.getElementById('fac-description').value.trim() ||
      `Well-maintained community ${sport.toLowerCase()} facility available for hourly reservation.`;

    const amenities = Array.from(
      document.querySelectorAll('#fac-amenities input[type="checkbox"]:checked')
    ).map((cb) => cb.value);

    if (!name) {
      return showAdminError('Please enter a facility name.');
    }
    if (!location) {
      return showAdminError('Please enter a zone or location.');
    }
    if (!surface) {
      return showAdminError('Please specify the surface type.');
    }
    if (Number.isNaN(rate) || rate < 0) {
      return showAdminError('Hourly rate must be 0 or higher.');
    }
    if (closeHour <= openHour) {
      return showAdminError('Closing hour must be later than opening hour.');
    }

    const newFacility = {
      id: `fac-${Date.now().toString(36)}-${Math.floor(Math.random() * 100)}`,
      name,
      sport,
      location,
      surface,
      capacity,
      hourlyRate: Math.round(rate),
      openHour,
      closeHour,
      amenities: amenities.length > 0 ? amenities : ['Open Access'],
      image: imagePreset === 'auto' ? SPORT_IMAGE_MAP[sport] || 'assets/sports-hero.jpg' : imagePreset,
      description,
    };

    state.facilities.unshift(newFacility);
    safeSave(STORAGE_KEYS.facilities, state.facilities);
    el.addFacilityForm.reset();
    document.getElementById('fac-rate').value = '500';
    el.facOpen.value = '6';
    el.facClose.value = '22';
    renderAll();
    showToast(`Added ${newFacility.name} to listings.`, 'success');
  }

  function showAdminError(msg) {
    el.adminFormError.textContent = msg;
    el.adminFormError.hidden = false;
  }

  function resetAllFilters() {
    state.filters = {
      search: '',
      sport: 'All',
      date: getTodayISO(),
      window: 'all',
      availableOnly: false,
    };
    el.searchInput.value = '';
    el.filterDate.value = state.filters.date;
    el.filterWindow.value = 'all';
    el.filterAvailableOnly.checked = false;
    renderSportChips();
    renderFacilityGrid();
  }

  function promptResetDemoData() {
    openConfirm({
      title: 'Reset all demo data?',
      message: 'This will restore the default 8 community facilities and sample reservations, overwriting any local changes you made.',
      confirmLabel: 'Reset data',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        state.facilities = getDefaultFacilities();
        state.bookings = getDefaultBookings();
        safeSave(STORAGE_KEYS.facilities, state.facilities);
        safeSave(STORAGE_KEYS.bookings, state.bookings);
        resetAllFilters();
        renderAll();
        showToast('Demo facilities and bookings restored.', 'success');
      },
    });
  }

  // ---------- Event Bindings ----------

  function bindEvents() {
    window.addEventListener('hashchange', () => {
      switchView(resolveViewFromHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Cross-tab sync
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.facilities) {
        state.facilities = safeLoad(STORAGE_KEYS.facilities, getDefaultFacilities);
        renderAll();
      } else if (e.key === STORAGE_KEYS.bookings) {
        state.bookings = safeLoad(STORAGE_KEYS.bookings, getDefaultBookings);
        renderAll();
        if (!el.bookingModal.hidden) {
          renderModalSlots();
          updateModalSummary();
        }
      }
    });

    el.heroBrowseBtn.addEventListener('click', () => {
      document.getElementById('catalog-section').scrollIntoView({ behavior: 'smooth' });
    });

    el.headerBookCta.addEventListener('click', () => {
      if (state.facilities.length > 0) {
        openBookingModal(state.facilities[0].id);
      } else {
        window.location.hash = '#admin';
        showToast('Add a facility in Admin before booking.');
      }
    });

    // Filters
    el.searchInput.addEventListener('input', (e) => {
      state.filters.search = e.target.value;
      renderFacilityGrid();
    });

    el.filterDate.addEventListener('change', (e) => {
      state.filters.date = e.target.value || getTodayISO();
      renderFacilityGrid();
    });

    el.filterWindow.addEventListener('change', (e) => {
      state.filters.window = e.target.value;
      renderFacilityGrid();
    });

    el.filterAvailableOnly.addEventListener('change', (e) => {
      state.filters.availableOnly = e.target.checked;
      renderFacilityGrid();
    });

    el.sportChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.sport-chip');
      if (!chip) return;
      state.filters.sport = chip.dataset.sport;
      renderSportChips();
      renderFacilityGrid();
    });

    el.clearFiltersBtn.addEventListener('click', resetAllFilters);
    el.emptyResetBtn.addEventListener('click', resetAllFilters);

    // Delegated actions (book, cancel, delete, remove facility)
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'book') openBookingModal(id);
      else if (action === 'cancel-booking') promptCancelBooking(id);
      else if (action === 'delete-booking') promptDeleteBooking(id);
      else if (action === 'remove-facility') promptRemoveFacility(id);
    });

    // Bookings sub-tabs
    el.bookingTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.bookingTab = tab.dataset.bookingTab;
        renderBookingsView();
      });
    });

    // Admin sub-tabs & controls
    el.adminTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.adminTab = tab.dataset.adminTab;
        renderAdminView();
      });
    });

    el.adminBookingFilter.addEventListener('change', (e) => {
      state.adminBookingFilter = e.target.value;
      renderAdminView();
    });

    el.addFacilityForm.addEventListener('submit', handleAddFacility);
    el.resetDemoBtn.addEventListener('click', promptResetDemoData);

    // Booking modal interactions
    el.bookingModalClose.addEventListener('click', closeBookingModal);
    el.bmCancelBtn.addEventListener('click', closeBookingModal);
    el.bookingModal.addEventListener('click', (e) => {
      if (e.target === el.bookingModal) closeBookingModal();
    });

    el.bmDate.addEventListener('change', (e) => {
      const val = e.target.value;
      state.modal.date = val && val >= getTodayISO() ? val : getTodayISO();
      el.bmDate.value = state.modal.date;
      el.bmError.hidden = true;
      renderModalSlots();
      updateModalSummary();
    });

    el.bmDurationBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const dur = Number(btn.dataset.duration);
        state.modal.duration = dur;
        el.bmDurationBtns.forEach((b) => b.classList.toggle('active', b === btn));
        el.bmError.hidden = true;
        renderModalSlots();
        updateModalSummary();
      });
    });

    el.bmSlotGrid.addEventListener('click', (e) => {
      const slotBtn = e.target.closest('.slot-btn');
      if (!slotBtn || slotBtn.disabled) return;
      const hour = Number(slotBtn.dataset.hour);
      const facility = state.facilities.find((f) => f.id === state.modal.facilityId);
      if (!facility) return;

      const check = getSlotStatus(facility, state.modal.date, hour, state.modal.duration);
      if (!check.selectable) return;

      state.modal.startHour = hour;
      el.bmError.hidden = true;
      renderModalSlots();
      updateModalSummary();
    });

    el.bookingForm.addEventListener('submit', handleBookingSubmit);

    el.bsDoneBtn.addEventListener('click', closeBookingModal);
    el.bsViewBookingsBtn.addEventListener('click', () => {
      closeBookingModal();
      state.bookingTab = 'upcoming';
      window.location.hash = '#bookings';
    });

    // Confirm modal
    el.confirmCancelBtn.addEventListener('click', closeConfirm);
    el.confirmModal.addEventListener('click', (e) => {
      if (e.target === el.confirmModal) closeConfirm();
    });
    el.confirmOkBtn.addEventListener('click', () => {
      const cb = state.confirmCallback;
      closeConfirm();
      if (typeof cb === 'function') cb();
    });

    // Keyboard Escape
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!el.confirmModal.hidden) {
        closeConfirm();
      } else if (!el.bookingModal.hidden) {
        closeBookingModal();
      }
    });
  }

  // ---------- Init ----------

  function init() {
    el.filterDate.min = getTodayISO();
    el.filterDate.value = state.filters.date;
    populateAdminHourSelects();
    bindEvents();
    switchView(resolveViewFromHash());
  }

  init();
})();
