/**
 * OtoRezerv Pro - Rent A Car & Araç Kiralama Yönetim Sistemi
 * Çift Modlu: Yerel Ağ REST API + Çevrimdışı LocalStorage
 */

const DEFAULT_DATA = {
  settings: {
    businessName: "Asil Rent A Car & Filo Kiralama",
    businessPhone: "0532 555 4433",
    businessAddress: "Havalimanı Yolu Cad. No:45 / İstanbul",
    currency: "₺",
    locations: [
      "Merkez Ofis",
      "İstanbul Havalimanı (IST)",
      "Sabiha Gökçen Havalimanı (SAW)",
      "Otogar Şubesi",
      "Müşteri Adresine Teslim"
    ],
    terms: "Kiralama süresi boyunca trafik cezaları, HGS/OGS geçişleri ve yakıt kiracıya aittir. Araç teslim alındığı yakıt seviyesinde iade edilmelidir."
  },
  vehicles: [
    {
      id: "v-1",
      plate: "34 ABC 789",
      brand: "Renault",
      model: "Megane 1.3 TCe",
      year: 2023,
      fuel: "Benzin",
      transmission: "Otomatik",
      dailyPrice: 1200,
      status: "rented",
      currentKm: 42500,
      notes: "Bakımı yeni yapıldı, kış lastikleri takılı."
    },
    {
      id: "v-2",
      plate: "34 XYZ 456",
      brand: "Fiat",
      model: "Egea 1.6 Multijet",
      year: 2024,
      fuel: "Dizel",
      transmission: "Manuel",
      dailyPrice: 950,
      status: "available",
      currentKm: 28000,
      notes: "Tertemiz, çiziksiz."
    },
    {
      id: "v-3",
      plate: "34 CAR 321",
      brand: "Volkswagen",
      model: "Passat 1.5 TSI",
      year: 2023,
      fuel: "Benzin",
      transmission: "Otomatik",
      dailyPrice: 2200,
      status: "available",
      currentKm: 35000,
      notes: "VIP araç, cam tavan, deri koltuk."
    },
    {
      id: "v-4",
      plate: "34 LUX 101",
      brand: "Peugeot",
      model: "3008 Allure SUV",
      year: 2024,
      fuel: "Dizel",
      transmission: "Otomatik",
      dailyPrice: 1850,
      status: "available",
      currentKm: 19500,
      notes: "Geniş bagaj, aileler için ideal."
    }
  ],
  customers: [
    {
      id: "c-1",
      name: "Murat Keskin",
      phone: "0532 999 1122",
      tcNo: "12345678901",
      licenseNo: "B-987654",
      email: "murat.keskin@email.com",
      notes: "Düzenli kurumsal müşteri, araçları temiz kullanır.",
      rating: "Güvenilir",
      createdAt: "2026-11-10T10:00:00Z"
    },
    {
      id: "c-2",
      name: "Serkan Aydın",
      phone: "0542 333 4455",
      tcNo: "98765432109",
      licenseNo: "B-123456",
      email: "serkan.aydin@email.com",
      notes: "Havalimanı teslimatlarını tercih eder.",
      rating: "Güvenilir",
      createdAt: "2026-11-15T14:20:00Z"
    }
  ],
  reservations: [
    {
      id: "r-101",
      customerId: "c-1",
      customerName: "Murat Keskin",
      customerPhone: "0532 999 1122",
      customerTc: "12345678901",
      vehicleId: "v-1",
      vehiclePlate: "34 ABC 789",
      vehicleName: "Renault Megane 1.3 TCe (Otomatik)",
      pickupDate: new Date().toISOString().split('T')[0],
      pickupTime: "10:00",
      pickupLocation: "İstanbul Havalimanı (IST)",
      dropoffDate: new Date(Date.now() + 3*86400000).toISOString().split('T')[0],
      dropoffTime: "18:00",
      dropoffLocation: "İstanbul Havalimanı (IST)",
      totalDays: 3,
      dailyRate: 1200,
      rentalTotal: 3600,
      extraFees: 400,
      totalAmount: 4000,
      depositAmount: 2000,
      paidAmount: 1500,
      remainingAmount: 2500,
      paymentStatus: "partial",
      paymentMethod: "Kredi Kartı",
      status: "active",
      pickupKm: 42500,
      dropoffKm: 0,
      fuelLevel: "Dolu",
      notes: "Full kasko eklendi. Depozito kredi kartından bloke edildi.",
      createdAt: "2026-11-23T09:00:00Z"
    }
  ]
};

const app = {
  data: JSON.parse(JSON.stringify(DEFAULT_DATA)),
  isServerConnected: false,
  currentTab: 'dashboard',
  searchQuery: '',
  filterStatus: 'all',
  filterVehicle: 'all',
  activeModal: null,
  editingReservationId: null,
  editingVehicleId: null,
  editingCustomerId: null,
  selectedCustomerIdForForm: null,
  tunnelInfo: { localUrl: '', onlineUrl: '' },

  serverUpdatedAt: null,

  async init() {
    this.bindEvents();
    this.bindLoginForm();
    if (!await this.loadData()) return;
    this.loadTunnelInfo();
    this.render();
    this.initServiceWorker();
    this.updateClock();
    setInterval(() => this.updateClock(), 60000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') this.refreshFromCloud();
    });
    setInterval(() => {
      if (document.visibilityState === 'visible') this.refreshFromCloud();
    }, 30000);
  },

  loadTunnelInfo() {
    this.tunnelInfo = { onlineUrl: window.location.origin, localUrl: '' };
  },

  apiFetch(url, options = {}) {
    return fetch(url, {
      cache: 'no-store',
      credentials: 'same-origin',
      ...options,
      headers: { 'X-OtoRezerv': '1', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(options.headers || {}) }
    });
  },

  bindLoginForm() {
    const form = document.getElementById('login-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('login-password');
      const errorEl = document.getElementById('login-error');
      const btn = document.getElementById('login-submit');
      errorEl.classList.add('hidden');
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Giriş yapılıyor...';
      try {
        const res = await this.apiFetch('/api/login', {
          method: 'POST',
          body: JSON.stringify({
            username: document.getElementById('login-username').value.trim(),
            password: input.value
          })
        });
        if (res.ok) {
          input.value = '';
          if (this._loginResolve) this._loginResolve();
          return;
        }
        const body = await res.json().catch(() => ({}));
        errorEl.textContent = body.error || 'Giriş başarısız';
        errorEl.classList.remove('hidden');
        input.select();
      } catch (err) {
        errorEl.textContent = 'İnternet bağlantısı yok. Lütfen tekrar deneyin.';
        errorEl.classList.remove('hidden');
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> Giriş Yap';
      }
    });
  },

  waitForLogin() {
    document.getElementById('login-overlay')?.classList.remove('hidden');
    setTimeout(() => document.getElementById('login-password')?.focus(), 50);
    return new Promise(resolve => { this._loginResolve = resolve; });
  },

  async logout() {
    if (!confirm('Oturumu kapatmak istediğinize emin misiniz?')) return;
    try { await this.apiFetch('/api/logout', { method: 'POST' }); } catch (e) {}
    localStorage.removeItem('otorezerv_data');
    localStorage.removeItem('otorezerv_pending');
    window.location.reload();
  },

  async refreshFromCloud() {
    if (!this.isServerConnected || this.activeModal || this._saving) {
      if (!this.isServerConnected) this.syncPendingChanges();
      return;
    }
    try {
      const res = await this.apiFetch('/api/data');
      if (res.status === 401) return window.location.reload();
      if (!res.ok) return;
      const body = await res.json();
      if (body.data && body.updatedAt !== this.serverUpdatedAt) {
        this.data = body.data;
        this.serverUpdatedAt = body.updatedAt;
        this.saveToLocalStorage();
        this.render();
      }
    } catch (e) {}
  },

  async syncPendingChanges() {
    if (localStorage.getItem('otorezerv_pending') !== '1') return;
    try {
      const res = await this.apiFetch('/api/data', { method: 'POST', body: JSON.stringify(this.data) });
      if (res.ok) {
        const body = await res.json();
        this.serverUpdatedAt = body.updatedAt;
        localStorage.removeItem('otorezerv_pending');
        this.isServerConnected = true;
        this.showSyncStatus(true);
        this.showToast('Çevrimdışı değişiklikler buluta aktarıldı', 'success');
      }
    } catch (e) {}
  },

  openPhoneConnectModal() {
    const modal = document.getElementById('phone-connect-modal');
    if (!modal) return;

    const targetUrl = this.tunnelInfo.onlineUrl || this.tunnelInfo.localUrl || window.location.origin;
    const qrImg = document.getElementById('phone-qr-img');
    const onlineUrlEl = document.getElementById('phone-online-url');
    const localUrlEl = document.getElementById('phone-local-url');

    if (qrImg) {
      qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(targetUrl)}&margin=10`;
    }

    if (onlineUrlEl) {
      if (this.tunnelInfo.onlineUrl) {
        onlineUrlEl.innerText = this.tunnelInfo.onlineUrl;
        onlineUrlEl.href = this.tunnelInfo.onlineUrl;
        document.getElementById('phone-online-box')?.classList.remove('hidden');
      } else {
        document.getElementById('phone-online-box')?.classList.add('hidden');
      }
    }

    if (localUrlEl) {
      const local = this.tunnelInfo.localUrl || `http://${window.location.hostname}:5000`;
      localUrlEl.innerText = local;
      localUrlEl.href = local;
    }

    modal.classList.remove('hidden');
  },

  closePhoneConnectModal() {
    document.getElementById('phone-connect-modal')?.classList.add('hidden');
  },

  initServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('/sw.js').catch(err => {
        console.log('SW atlandı:', err);
      });
    }
  },

  async loadData() {
    try {
      let res = await this.apiFetch('/api/data');
      if (res.status === 401) {
        await this.waitForLogin();
        res = await this.apiFetch('/api/data');
      }
      if (!res.ok) {
        throw new Error(res.status === 401 ? 'Giriş doğrulanamadı. Kullanıcı adı ve şifrenizi kontrol edin.' : 'Yönetim verileri alınamadı.');
      }
      const body = await res.json();
      const local = localStorage.getItem('otorezerv_data');
      if (body.empty) {
        this.data = local ? JSON.parse(local) : JSON.parse(JSON.stringify(DEFAULT_DATA));
        this.isServerConnected = true;
        await this.saveData();
      } else if (localStorage.getItem('otorezerv_pending') === '1' && local) {
        this.data = JSON.parse(local);
        this.isServerConnected = true;
        await this.saveData();
      } else {
        this.data = body.data;
        this.serverUpdatedAt = body.updatedAt;
        this.isServerConnected = true;
        this.saveToLocalStorage();
      }
      this.showSyncStatus(true);
      document.getElementById('login-overlay')?.classList.add('hidden');
      return true;
    } catch (e) {
      console.error('Yönetim paneli güvenli biçimde açılamadı:', e);
      const overlay = document.getElementById('login-overlay');
      const error = document.getElementById('login-error');
      error.textContent = e.message || 'Sunucuya bağlanılamadı. Panel güvenli biçimde açılamadı; lütfen daha sonra tekrar deneyin.';
      error.classList.remove('hidden');
      overlay?.classList.remove('hidden');
      return false;
    }
  },

  async saveData() {
    this.saveToLocalStorage();
    this._saving = true;
    try {
      const res = await this.apiFetch('/api/data', {
        method: 'POST',
        body: JSON.stringify(this.data)
      });
      if (res.status === 401) {
        localStorage.setItem('otorezerv_pending', '1');
        this.showToast('Oturum süresi doldu, tekrar giriş yapın', 'error');
        setTimeout(() => window.location.reload(), 1500);
        return;
      }
      if (res.ok) {
        const body = await res.json();
        this.serverUpdatedAt = body.updatedAt;
        localStorage.removeItem('otorezerv_pending');
        this.isServerConnected = true;
        this.showSyncStatus(true);
        this.showToast('Buluta kaydedildi', 'success');
        return;
      }
    } catch (e) {
    } finally {
      this._saving = false;
    }
    localStorage.setItem('otorezerv_pending', '1');
    this.isServerConnected = false;
    this.showSyncStatus(false);
    this.showToast('İnternet yok: cihaza kaydedildi, bağlanınca buluta aktarılacak', 'info');
  },

  saveToLocalStorage() {
    try {
      localStorage.setItem('otorezerv_data', JSON.stringify(this.data));
    } catch (e) {}
  },

  showSyncStatus(isServer) {
    const el = document.getElementById('sync-status-badge');
    if (!el) return;
    if (isServer) {
      el.className = 'inline-flex items-center';
      el.title = 'Bulut bağlantısı aktif';
      el.setAttribute('aria-label', el.title);
      el.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500"></span>';
    } else {
      el.className = 'inline-flex items-center';
      el.title = 'Bulut bağlantısı aktif değil; değişiklikler cihazda saklanıyor';
      el.setAttribute('aria-label', el.title);
      el.innerHTML = '<span class="w-2 h-2 rounded-full bg-rose-500"></span>';
    }
  },

  showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    const colors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      info: 'bg-blue-600 text-white'
    };
    toast.className = `fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium transition-all duration-300 transform translate-y-0 opacity-100 ${colors[type] || colors.info}`;
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
    setTimeout(() => {
      toast.className = 'fixed bottom-20 md:bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-sm font-medium transition-all duration-300 transform translate-y-10 opacity-0 pointer-events-none bg-slate-800 text-white';
    }, 2500);
  },

  updateClock() {
    const el = document.getElementById('current-date-display');
    if (!el) return;
    const now = new Date();
    el.innerText = now.toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  },

  setTab(tabName) {
    this.currentTab = tabName;
    document.querySelectorAll('[data-tab-target]').forEach(btn => {
      btn.classList.toggle('active-tab', btn.getAttribute('data-tab-target') === tabName);
    });

    ['dashboard', 'reservations', 'vehicles', 'customers', 'finance', 'settings', 'site'].forEach(name => {
      const section = document.getElementById(`tab-content-${name}`);
      if (section) section.classList.toggle('hidden', name !== tabName);
    });

    this.render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  render() {
    this.updateBusinessNameUI();
    if (this.currentTab === 'dashboard') this.renderDashboard();
    else if (this.currentTab === 'reservations') this.renderReservationsList();
    else if (this.currentTab === 'vehicles') this.renderVehiclesList();
    else if (this.currentTab === 'customers') this.renderCustomersList();
    else if (this.currentTab === 'finance') this.renderFinance();
    else if (this.currentTab === 'settings') this.renderSettings();
    else if (this.currentTab === 'site') this.renderSiteAdmin?.();
  },

  updateBusinessNameUI() {
    const settings = this.data.settings || {};
    const nameEls = document.querySelectorAll('.business-name-text');
    nameEls.forEach(el => el.innerText = settings.businessName || 'OtoRezerv Pro');
    const kicker = document.getElementById('dashboard-kicker');
    const dashboardTitle = document.getElementById('dashboard-title');
    if (kicker) kicker.innerText = settings.dashboardKicker || 'Rent A Car Yönetim Paneli';
    if (dashboardTitle) dashboardTitle.innerText = settings.dashboardTitle || 'Filo ve Rezervasyon Durumu';
    const favicon = document.querySelector('link[rel="icon"]');
    const icon = settings.appIcon || '';
    if (favicon) favicon.href = icon || '/icon-192.png';
    const appleIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (appleIcon) appleIcon.href = icon || '/icon-192.png';
    const logo = document.getElementById('app-logo-icon');
    const logoGlyph = document.getElementById('app-logo-glyph');
    if (logo) {
      logo.style.backgroundImage = icon ? `url("${icon}")` : '';
      if (logoGlyph) logoGlyph.classList.toggle('hidden', Boolean(icon));
    }
    const manifestLink = document.querySelector('link[rel="manifest"]');
    const manifestConfig = JSON.stringify([icon, settings.businessName || 'OtoRezerv Pro']);
    if (manifestLink && this._manifestConfig !== manifestConfig) {
      if (this._customManifestUrl) URL.revokeObjectURL(this._customManifestUrl);
      this._customManifestUrl = null;
      this._manifestConfig = manifestConfig;
      const manifest = {
        name: settings.businessName || 'OtoRezerv Pro',
        short_name: settings.businessName || 'OtoRezerv',
        start_url: '/admin',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#1e40af',
        icons: [{ src: icon || '/icon-192.png', sizes: '192x192', type: icon ? 'image/jpeg' : 'image/png', purpose: 'any maskable' }]
      };
      this._customManifestUrl = URL.createObjectURL(new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' }));
      manifestLink.href = this._customManifestUrl;
    }
  },

  // -------------------------------------------------------------
  // DASHBOARD / ÖZET VE FİLO DURUMU
  // -------------------------------------------------------------
  renderDashboard() {
    const todayStr = new Date().toISOString().split('T')[0];
    const reservations = this.data.reservations || [];
    const vehicles = this.data.vehicles || [];
    const currency = this.data.settings.currency || '₺';

    // Filo İstatistikleri
    const rentedVehicles = vehicles.filter(v => v.status === 'rented');
    const availableVehicles = vehicles.filter(v => v.status === 'available');
    const todayPickups = reservations.filter(r => r.pickupDate === todayStr && r.status !== 'cancelled');
    const todayDropoffs = reservations.filter(r => r.dropoffDate === todayStr && r.status !== 'cancelled');

    // Finansal Metrikler
    let totalCiro = 0;
    let totalCollected = 0;
    let totalRemaining = 0;
    let totalDeposit = 0;

    reservations.filter(r => r.status !== 'cancelled').forEach(r => {
      totalCiro += Number(r.totalAmount || 0);
      totalCollected += Number(r.paidAmount || 0);
      totalRemaining += Number(r.remainingAmount || 0);
      totalDeposit += Number(r.depositAmount || 0);
    });

    document.getElementById('stat-rented-vehicles').innerText = rentedVehicles.length;
    document.getElementById('stat-available-vehicles').innerText = availableVehicles.length;
    document.getElementById('stat-today-pickups').innerText = todayPickups.length;
    document.getElementById('stat-today-dropoffs').innerText = todayDropoffs.length;

    document.getElementById('stat-total-ciro').innerText = totalCiro.toLocaleString('tr-TR') + ' ' + currency;
    document.getElementById('stat-collected-sum').innerText = totalCollected.toLocaleString('tr-TR') + ' ' + currency;
    document.getElementById('stat-remaining-sum').innerText = totalRemaining.toLocaleString('tr-TR') + ' ' + currency;

    // Günün Araç Hareketleri (Teslim ve İadeler)
    const container = document.getElementById('dashboard-today-list');
    if (!container) return;

    const todayActions = reservations.filter(r => 
      (r.pickupDate === todayStr || r.dropoffDate === todayStr) && r.status !== 'cancelled'
    );

    if (todayActions.length === 0) {
      container.innerHTML = `
        <div class="text-center py-12 bg-white rounded-2xl border border-slate-200">
          <div class="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
            <i class="fa-solid fa-car-side"></i>
          </div>
          <h4 class="text-base font-semibold text-slate-800">Bugün İçin Araç Teslimi veya İadesi Yok</h4>
          <p class="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Bugüne kayıtlı gidiş/dönüş bulunmuyor. Yeni bir kiralama veya rezervasyon başlatmak için butona tıklayabilirsiniz.</p>
          <button onclick="app.openNewReservationModal()" class="mt-4 px-4 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition">
            <i class="fa-solid fa-plus mr-1"></i> Yeni Araç Kirala / Rezerve Et
          </button>
        </div>
      `;
      return;
    }

    let html = '';
    todayActions.forEach(r => {
      const isPickup = r.pickupDate === todayStr;
      const cleanPhone = (r.customerPhone || '').replace(/\D/g, '');
      const actionBadge = isPickup 
        ? '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800"><i class="fa-solid fa-arrow-up-right-from-square"></i> MÜŞTERİYE TESLİMAT</span>'
        : '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800"><i class="fa-solid fa-arrow-down-left-and-up-right-to-center"></i> ARAÇ İADESİ (DÖNÜŞ)</span>';

      html += `
        <div class="bg-white p-4 md:p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-blue-300 transition-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="w-14 h-14 rounded-2xl bg-blue-50 text-blue-700 flex flex-col items-center justify-center shrink-0 border border-blue-100">
              <i class="fa-solid fa-car text-xl"></i>
              <span class="text-[10px] font-black uppercase mt-0.5">${r.vehiclePlate.split(' ')[0] || 'PLAKA'}</span>
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <span class="px-2 py-0.5 bg-slate-900 text-white rounded font-mono font-bold text-xs">${r.vehiclePlate}</span>
                <h4 class="font-bold text-slate-800 text-base">${this.escapeHtml(r.vehicleName)}</h4>
                ${actionBadge}
              </div>
              <div class="text-xs text-slate-600 mt-1.5 flex items-center gap-3 flex-wrap">
                <span><i class="fa-solid fa-user text-slate-400 mr-1"></i><strong>${this.escapeHtml(r.customerName)}</strong></span>
                <a href="tel:${cleanPhone}" class="text-blue-600 hover:underline"><i class="fa-solid fa-phone text-blue-500 mr-1"></i>${this.escapeHtml(r.customerPhone)}</a>
                <span><i class="fa-regular fa-clock text-slate-400 mr-1"></i>Saat: <strong>${isPickup ? r.pickupTime : r.dropoffTime}</strong></span>
                <span><i class="fa-solid fa-location-dot text-rose-500 mr-1"></i>${this.escapeHtml(isPickup ? r.pickupLocation : r.dropoffLocation)}</span>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
            <div class="text-left md:text-right">
              <div class="text-sm font-extrabold text-slate-900">${Number(r.totalAmount || 0).toLocaleString('tr-TR')} ${currency}</div>
              <div class="text-xs ${r.remainingAmount > 0 ? 'text-rose-600 font-bold' : 'text-emerald-600 font-semibold'}">
                ${r.remainingAmount > 0 ? `Kalan: ${Number(r.remainingAmount).toLocaleString('tr-TR')} ${currency}` : 'Ödendi'}
              </div>
            </div>

            <div class="flex items-center gap-1.5">
              <button onclick="app.sendWhatsAppRental('${r.id}')" title="WhatsApp Bilgilendirme Gönder" class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition">
                <i class="fa-brands fa-whatsapp text-lg"></i>
              </button>
              <button onclick="app.printContract('${r.id}')" title="Kiralama Sözleşmesi & Teslim Formu Yazdır" class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-800 hover:text-white flex items-center justify-center transition">
                <i class="fa-solid fa-file-contract"></i>
              </button>
              <button onclick="app.editReservation('${r.id}')" title="Düzenle" class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center transition">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // -------------------------------------------------------------
  // REZERVASYONLAR VE KİRALIK ARAÇ YÖNETİMİ
  // -------------------------------------------------------------
  renderReservationsList() {
    const container = document.getElementById('reservations-list-container');
    if (!container) return;

    let list = [...(this.data.reservations || [])];
    const currency = this.data.settings.currency || '₺';

    // Arama
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      list = list.filter(r => 
        (r.customerName && r.customerName.toLowerCase().includes(q)) ||
        (r.customerPhone && r.customerPhone.includes(q)) ||
        (r.customerTc && r.customerTc.includes(q)) ||
        (r.vehiclePlate && r.vehiclePlate.toLowerCase().includes(q)) ||
        (r.vehicleName && r.vehicleName.toLowerCase().includes(q)) ||
        (r.pickupLocation && r.pickupLocation.toLowerCase().includes(q))
      );
    }

    // Durum Filtresi
    if (this.filterStatus !== 'all') {
      list = list.filter(r => r.status === this.filterStatus);
    }

    // Araç Filtresi
    if (this.filterVehicle !== 'all') {
      list = list.filter(r => r.vehicleId === this.filterVehicle);
    }

    list.sort((a, b) => (b.pickupDate || '').localeCompare(a.pickupDate || ''));
    document.getElementById('res-filter-count').innerText = `${list.length} Kiralama / Rezerve`;

    if (list.length === 0) {
      container.innerHTML = `
        <div class="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
            <i class="fa-solid fa-car-tunnel"></i>
          </div>
          <h4 class="text-base font-semibold text-slate-800">Rezervasyon Bulunamadı</h4>
          <p class="text-xs text-slate-500 mt-1">Arama filtrenizi temizleyebilir veya yeni bir araç kiralama kaydı açabilirsiniz.</p>
        </div>
      `;
      return;
    }

    let html = '';
    list.forEach(r => {
      const statusBadge = this.getRentalStatusBadge(r.status);
      const paymentBadge = this.getPaymentBadge(r.paymentStatus, r.remainingAmount, currency);
      const cleanPhone = (r.customerPhone || '').replace(/\D/g, '');

      html += `
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-blue-300 transition-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-start gap-4">
            <div class="w-14 h-14 rounded-2xl bg-slate-900 text-white flex flex-col items-center justify-center shrink-0 shadow-md">
              <span class="text-[10px] text-slate-400 font-bold uppercase">${r.totalDays || 1} GÜN</span>
              <span class="text-base font-black text-amber-400 leading-none mt-0.5">${r.vehiclePlate.split(' ')[0]}</span>
              <span class="text-[9px] text-slate-300">${r.vehiclePlate.split(' ').slice(1).join(' ')}</span>
            </div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h4 class="font-extrabold text-slate-900 text-base">${this.escapeHtml(r.vehicleName)}</h4>
                ${statusBadge}
                ${paymentBadge}
              </div>
              <div class="text-xs text-slate-600 mt-1.5 flex items-center gap-3 flex-wrap">
                <span><i class="fa-solid fa-user text-slate-400 mr-1"></i><strong>${this.escapeHtml(r.customerName)}</strong></span>
                <a href="tel:${cleanPhone}" class="text-blue-600 hover:underline"><i class="fa-solid fa-phone text-blue-500 mr-1"></i>${this.escapeHtml(r.customerPhone)}</a>
                ${r.customerTc ? `<span><i class="fa-solid fa-id-card text-slate-400 mr-1"></i>TC: ${r.customerTc}</span>` : ''}
              </div>
              <div class="text-xs text-slate-500 mt-2 flex items-center gap-2 flex-wrap bg-slate-50 p-2 rounded-xl border border-slate-100">
                <span><i class="fa-solid fa-arrow-right text-emerald-600 mr-1"></i>Alış: <strong>${this.formatDate(r.pickupDate)} ${r.pickupTime}</strong> (${this.escapeHtml(r.pickupLocation)})</span>
                <span class="text-slate-300">|</span>
                <span><i class="fa-solid fa-arrow-left text-rose-600 mr-1"></i>İade: <strong>${this.formatDate(r.dropoffDate)} ${r.dropoffTime}</strong> (${this.escapeHtml(r.dropoffLocation)})</span>
              </div>
            </div>
          </div>

          <div class="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
            <div class="text-left md:text-right">
              <div class="text-base font-extrabold text-slate-900">${Number(r.totalAmount || 0).toLocaleString('tr-TR')} ${currency}</div>
              <div class="text-xs text-slate-500">
                Kapora: <span class="font-bold text-emerald-600">${Number(r.paidAmount || 0).toLocaleString('tr-TR')} ${currency}</span>
                ${r.remainingAmount > 0 ? `| Kalan: <span class="font-bold text-rose-600">${Number(r.remainingAmount || 0).toLocaleString('tr-TR')} ${currency}</span>` : ''}
              </div>
              ${r.depositAmount > 0 ? `<div class="text-[11px] text-amber-700 font-semibold">Teminat: ${Number(r.depositAmount).toLocaleString('tr-TR')} ${currency}</div>` : ''}
            </div>

            <div class="flex items-center gap-1.5">
              <button onclick="app.sendWhatsAppRental('${r.id}')" title="WhatsApp Sözleşme/Onay Gönder" class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white flex items-center justify-center transition">
                <i class="fa-brands fa-whatsapp text-lg"></i>
              </button>
              <button onclick="app.printContract('${r.id}')" title="Kiralama Sözleşmesi & Teslim Formu Çıkar" class="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-900 hover:text-white flex items-center justify-center transition">
                <i class="fa-solid fa-file-contract"></i>
              </button>
              <button onclick="app.editReservation('${r.id}')" title="Düzenle" class="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center transition">
                <i class="fa-solid fa-pen-to-square"></i>
              </button>
              <button onclick="app.deleteReservation('${r.id}')" title="Sil" class="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white flex items-center justify-center transition">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // -------------------------------------------------------------
  // ARAÇ FİLOSU YÖNETİMİ (FILO)
  // -------------------------------------------------------------
  renderVehiclesList() {
    const container = document.getElementById('vehicles-list-container');
    if (!container) return;

    const list = this.data.vehicles || [];
    const currency = this.data.settings.currency || '₺';

    document.getElementById('veh-total-count').innerText = `${list.length} Araç Kayıtlı`;

    if (list.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
            <i class="fa-solid fa-car"></i>
          </div>
          <h4 class="text-base font-semibold text-slate-800">Filoda Kayıtlı Araç Yok</h4>
          <p class="text-xs text-slate-500 mt-1">Kiraya vereceğiniz araçları ekleyerek filonuzu oluşturun.</p>
        </div>
      `;
      return;
    }

    let html = '';
    list.forEach(v => {
      let statusBadge = '';
      if (v.status === 'available') {
        statusBadge = '<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Müsait / Boşta</span>';
      } else if (v.status === 'rented') {
        statusBadge = '<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800 animate-pulse">Şu An Kirada</span>';
      } else {
        statusBadge = '<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Bakımda / Serviste</span>';
      }

      html += `
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-blue-300 transition-card flex flex-col justify-between">
          <div>
            <div class="flex items-start justify-between gap-2 mb-3">
              <div>
                <span class="inline-block px-2 py-0.5 bg-slate-900 text-white rounded font-mono font-bold text-xs tracking-wider">${v.plate}</span>
                <h4 class="font-extrabold text-slate-900 text-base mt-1">${v.brand} ${v.model}</h4>
                <div class="text-xs text-slate-500">${v.year} Model • ${v.transmission} • ${v.fuel}</div>
              </div>
              <div class="flex flex-col items-end gap-1">
                ${statusBadge}
                <div class="text-sm font-black text-blue-600 mt-1">${Number(v.dailyPrice).toLocaleString('tr-TR')} ${currency} <span class="text-[10px] font-normal text-slate-400">/ Gün</span></div>
              </div>
            </div>

            <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs text-slate-600 flex items-center justify-between mb-3">
              <span><i class="fa-solid fa-gauge-high text-slate-400 mr-1"></i>Güncel Km: <strong>${Number(v.currentKm || 0).toLocaleString('tr-TR')} km</strong></span>
              <span><i class="fa-solid fa-gas-pump text-slate-400 mr-1"></i>${v.fuel}</span>
            </div>

            ${v.notes ? `<div class="text-xs text-slate-500 bg-amber-50/70 border border-amber-100 p-2 rounded-xl mb-3"><i class="fa-regular fa-note-sticky text-amber-600 mr-1"></i>${this.escapeHtml(v.notes)}</div>` : ''}
          </div>

          <div class="flex items-center gap-2 pt-3 border-t border-slate-100">
            <button onclick="app.quickRentVehicle('${v.id}')" ${v.status === 'rented' ? 'disabled' : ''} class="flex-1 py-2 px-3 ${v.status === 'rented' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20'} rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition">
              <i class="fa-solid fa-key"></i> Bu Aracı Kirala
            </button>
            <button onclick="app.editVehicle('${v.id}')" title="Düzenle" class="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-center transition">
              <i class="fa-solid fa-pen-to-square text-xs"></i>
            </button>
            <button onclick="app.deleteVehicle('${v.id}')" title="Sil" class="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center transition">
              <i class="fa-solid fa-trash-can text-xs"></i>
            </button>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // -------------------------------------------------------------
  // MÜŞTERİ YÖNETİMİ (OTOMATİK KAYIT & EHLİYET/TC TAKİBİ)
  // -------------------------------------------------------------
  renderCustomersList() {
    const container = document.getElementById('customers-list-container');
    if (!container) return;

    let list = [...(this.data.customers || [])];
    const currency = this.data.settings.currency || '₺';
    const reservations = this.data.reservations || [];

    const query = (document.getElementById('customer-search-input')?.value || '').toLowerCase().trim();
    if (query) {
      list = list.filter(c => 
        (c.name && c.name.toLowerCase().includes(query)) ||
        (c.phone && c.phone.includes(query)) ||
        (c.tcNo && c.tcNo.includes(query)) ||
        (c.licenseNo && c.licenseNo.toLowerCase().includes(query))
      );
    }

    document.getElementById('cust-total-count').innerText = `${list.length} Kayıtlı Müşteri`;

    if (list.length === 0) {
      container.innerHTML = `
        <div class="col-span-full text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div class="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
            <i class="fa-solid fa-id-card"></i>
          </div>
          <h4 class="text-base font-semibold text-slate-800">Kayıtlı Müşteri Bulunamadı</h4>
          <p class="text-xs text-slate-500 mt-1">Araç kiralama açtığınızda müşteriler otomatik olarak buraya eklenir.</p>
        </div>
      `;
      return;
    }

    let html = '';
    list.forEach(c => {
      const custRentals = reservations.filter(r => r.customerId === c.id || (r.customerPhone && r.customerPhone === c.phone));
      let totalSpent = 0;
      let totalDebt = 0;

      custRentals.filter(r => r.status !== 'cancelled').forEach(r => {
        totalSpent += Number(r.paidAmount || 0);
        totalDebt += Number(r.remainingAmount || 0);
      });

      const cleanPhone = (c.phone || '').replace(/\D/g, '');

      html += `
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-blue-300 transition-card flex flex-col justify-between">
          <div>
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-3">
                ${c.profileImage
                  ? `<img src="${this.escapeHtml(c.profileImage)}" alt="${this.escapeHtml(c.name)}" class="w-11 h-11 rounded-2xl object-cover border border-slate-200 shadow">`
                  : `<div class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-700 to-indigo-700 text-white font-bold flex items-center justify-center text-sm shadow">${this.getInitials(c.name)}</div>`}
                <div>
                  <h4 class="font-bold text-slate-900 text-base">${this.escapeHtml(c.name)}</h4>
                  <a href="tel:${cleanPhone}" class="text-xs text-blue-600 font-medium hover:underline flex items-center gap-1">
                    <i class="fa-solid fa-phone text-slate-400"></i> ${this.escapeHtml(c.phone)}
                  </a>
                </div>
              </div>
              <div class="flex items-center gap-1">
                <button onclick="app.editCustomer('${c.id}')" title="Düzenle" class="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-center transition">
                  <i class="fa-solid fa-pen-to-square text-xs"></i>
                </button>
                <button onclick="app.deleteCustomer('${c.id}')" title="Sil" class="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center transition">
                  <i class="fa-solid fa-trash-can text-xs"></i>
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-2 mt-3 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              <div><span class="text-slate-400">T.C. Kimlik:</span> <strong class="text-slate-800">${this.escapeHtml(c.tcNo || 'Belirtilmedi')}</strong></div>
              <div><span class="text-slate-400">Ehliyet:</span> <strong class="text-slate-800">${this.escapeHtml(c.licenseNo || 'Belirtilmedi')}</strong></div>
            </div>

            ${c.occupation ? `<div class="text-xs text-slate-600 mt-2"><strong>Meslek:</strong> ${this.escapeHtml(c.occupation)}</div>` : ''}
            ${c.address ? `<div class="text-xs text-slate-600 mt-1"><strong>Adres:</strong> ${this.escapeHtml(c.address)}</div>` : ''}
            ${c.notes ? `<div class="text-xs text-slate-600 bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 mt-2"><i class="fa-regular fa-message text-amber-600 mr-1"></i>${this.escapeHtml(c.notes)}</div>` : ''}

            <div class="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-100 text-center">
              <div class="bg-slate-50 p-2 rounded-xl">
                <div class="text-[10px] text-slate-500 font-semibold uppercase">Kiralama</div>
                <div class="text-sm font-extrabold text-slate-800">${custRentals.length} Kez</div>
              </div>
              <div class="bg-slate-50 p-2 rounded-xl">
                <div class="text-[10px] text-slate-500 font-semibold uppercase">Toplam Ciro</div>
                <div class="text-sm font-extrabold text-emerald-600">${totalSpent.toLocaleString('tr-TR')} ${currency}</div>
              </div>
              <div class="bg-slate-50 p-2 rounded-xl">
                <div class="text-[10px] text-slate-500 font-semibold uppercase">Kalan Borç</div>
                <div class="text-sm font-extrabold ${totalDebt > 0 ? 'text-rose-600' : 'text-slate-400'}">${totalDebt.toLocaleString('tr-TR')} ${currency}</div>
              </div>
            </div>
          </div>

          <div class="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100">
            <a href="https://wa.me/${cleanPhone}" target="_blank" class="flex-1 py-2 px-3 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition">
              <i class="fa-brands fa-whatsapp text-sm"></i> WhatsApp
            </a>
            <button onclick="app.quickReservationForCustomer('${c.id}')" class="flex-1 py-2 px-3 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition">
              <i class="fa-solid fa-key text-xs"></i> Araç Kirala
            </button>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // -------------------------------------------------------------
  // KASA & FİNANS (GELİR, DEPOZİTO, ALACAKLAR)
  // -------------------------------------------------------------
  renderFinance() {
    const reservations = (this.data.reservations || []).filter(r => r.status !== 'cancelled');
    const currency = this.data.settings.currency || '₺';

    let totalCiro = 0;
    let totalNakit = 0;
    let totalKrediKarti = 0;
    let totalHavale = 0;
    let totalKalanAlacak = 0;
    let totalDepozito = 0;

    reservations.forEach(r => {
      totalCiro += Number(r.totalAmount || 0);
      const paid = Number(r.paidAmount || 0);
      const remaining = Number(r.remainingAmount || 0);
      totalKalanAlacak += remaining;
      totalDepozito += Number(r.depositAmount || 0);

      if (r.paymentMethod === 'Nakit') totalNakit += paid;
      else if (r.paymentMethod === 'Kredi Kartı') totalKrediKarti += paid;
      else if (r.paymentMethod === 'Havale / EFT') totalHavale += paid;
      else totalNakit += paid;
    });

    const totalTahsilat = totalNakit + totalKrediKarti + totalHavale;

    document.getElementById('fin-total-ciro').innerText = totalCiro.toLocaleString('tr-TR') + ' ' + currency;
    document.getElementById('fin-total-tahsilat').innerText = totalTahsilat.toLocaleString('tr-TR') + ' ' + currency;
    document.getElementById('fin-total-alacak').innerText = totalKalanAlacak.toLocaleString('tr-TR') + ' ' + currency;
    document.getElementById('fin-total-depozito').innerText = totalDepozito.toLocaleString('tr-TR') + ' ' + currency;

    document.getElementById('fin-nakit-sum').innerText = totalNakit.toLocaleString('tr-TR') + ' ' + currency;
    document.getElementById('fin-kart-sum').innerText = totalKrediKarti.toLocaleString('tr-TR') + ' ' + currency;
    document.getElementById('fin-havale-sum').innerText = totalHavale.toLocaleString('tr-TR') + ' ' + currency;

    const debtList = reservations.filter(r => r.remainingAmount > 0);
    const debtContainer = document.getElementById('finance-debt-list');
    if (!debtContainer) return;

    if (debtList.length === 0) {
      debtContainer.innerHTML = `
        <div class="text-center py-8 text-slate-500 text-sm">
          <i class="fa-solid fa-circle-check text-emerald-500 text-2xl mb-2"></i>
          <div>Tebrikler! Tahsil edilmemiş herhangi bir kira bakiyesi bulunmuyor.</div>
        </div>
      `;
      return;
    }

    let html = '';
    debtList.forEach(r => {
      html += `
        <div class="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl hover:bg-slate-100 transition">
          <div>
            <div class="font-bold text-slate-800 text-sm">${this.escapeHtml(r.customerName)} (${r.vehiclePlate})</div>
            <div class="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
              <span>Alış: ${this.formatDate(r.pickupDate)}</span>
              <span>İade: ${this.formatDate(r.dropoffDate)}</span>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="text-right">
              <div class="text-xs text-slate-400">Teslimde Kalan</div>
              <div class="font-extrabold text-rose-600 text-sm">${Number(r.remainingAmount).toLocaleString('tr-TR')} ${currency}</div>
            </div>
            <button onclick="app.sendDebtReminderWhatsApp('${r.id}')" class="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-semibold hover:bg-emerald-700 flex items-center gap-1 transition">
              <i class="fa-brands fa-whatsapp"></i> Hatırlat
            </button>
          </div>
        </div>
      `;
    });
    debtContainer.innerHTML = html;
  },

  // -------------------------------------------------------------
  // AYARLAR
  // -------------------------------------------------------------
  renderSettings() {
    const s = this.data.settings || {};
    document.getElementById('setting-biz-name').value = s.businessName || '';
    document.getElementById('setting-biz-phone').value = s.businessPhone || '';
    document.getElementById('setting-biz-address').value = s.businessAddress || '';
    document.getElementById('setting-currency').value = s.currency || '₺';
    document.getElementById('setting-terms').value = s.terms || '';

    const locContainer = document.getElementById('settings-locations-list');
    if (locContainer) {
      locContainer.innerHTML = (s.locations || []).map((loc, idx) => `
        <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-semibold">
          ${this.escapeHtml(loc)}
          <button onclick="app.removeLocation(${idx})" class="text-slate-400 hover:text-rose-600"><i class="fa-solid fa-xmark"></i></button>
        </span>
      `).join('');
    }
  },

  saveSettingsForm(e) {
    if (e) e.preventDefault();
    this.data.settings.businessName = document.getElementById('setting-biz-name').value.trim() || 'OtoRezerv Pro';
    this.data.settings.businessPhone = document.getElementById('setting-biz-phone').value.trim();
    this.data.settings.businessAddress = document.getElementById('setting-biz-address').value.trim();
    this.data.settings.currency = document.getElementById('setting-currency').value.trim() || '₺';
    this.data.settings.terms = document.getElementById('setting-terms').value.trim();

    this.saveData();
    this.render();
    this.showToast('Rent A Car ayarları kaydedildi', 'success');
  },

  addCustomLocation() {
    const input = document.getElementById('new-location-input');
    const val = input.value.trim();
    if (!val) return;
    if (!this.data.settings.locations) this.data.settings.locations = [];
    if (!this.data.settings.locations.includes(val)) {
      this.data.settings.locations.push(val);
      this.saveData();
      this.renderSettings();
      input.value = '';
    }
  },

  removeLocation(idx) {
    if (!this.data.settings.locations) return;
    this.data.settings.locations.splice(idx, 1);
    this.saveData();
    this.renderSettings();
  },

  // -------------------------------------------------------------
  // REZERVASYON FORMU & AKILLI OTOMATİK HESAPLAMA
  // -------------------------------------------------------------
  openNewReservationModal() {
    this.editingReservationId = null;
    this.selectedCustomerIdForForm = null;

    const modal = document.getElementById('reservation-modal');
    document.getElementById('res-modal-title').innerText = 'Yeni Araç Kiralama & Rezervasyon';
    document.getElementById('reservation-form').reset();

    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    document.getElementById('form-res-pickup-date').value = today;
    document.getElementById('form-res-pickup-time').value = '10:00';
    document.getElementById('form-res-dropoff-date').value = tomorrow;
    document.getElementById('form-res-dropoff-time').value = '10:00';

    this.populateVehiclesDropdown();
    this.populateLocationsDropdown();
    this.hideCustomerAutocomplete();

    // İlk araç seçilirse fiyatını çek
    this.onVehicleSelectChange();

    document.getElementById('form-res-status').value = 'active';
    document.getElementById('form-res-payment-status').value = 'partial';
    document.getElementById('form-res-payment-method').value = 'Kredi Kartı';

    modal.classList.remove('hidden');
    document.getElementById('form-cust-name').focus();
  },

  editReservation(id) {
    const res = (this.data.reservations || []).find(r => r.id === id);
    if (!res) return;

    this.editingReservationId = id;
    this.selectedCustomerIdForForm = res.customerId || null;

    const modal = document.getElementById('reservation-modal');
    document.getElementById('res-modal-title').innerText = 'Kiralama / Rezervasyonu Düzenle';

    this.populateVehiclesDropdown();
    this.populateLocationsDropdown();

    document.getElementById('form-cust-name').value = res.customerName || '';
    document.getElementById('form-cust-phone').value = res.customerPhone || '';
    document.getElementById('form-cust-tc').value = res.customerTc || '';

    document.getElementById('form-res-vehicle').value = res.vehicleId || '';
    document.getElementById('form-res-pickup-date').value = res.pickupDate || '';
    document.getElementById('form-res-pickup-time').value = res.pickupTime || '';
    document.getElementById('form-res-pickup-loc').value = res.pickupLocation || '';
    document.getElementById('form-res-dropoff-date').value = res.dropoffDate || '';
    document.getElementById('form-res-dropoff-time').value = res.dropoffTime || '';
    document.getElementById('form-res-dropoff-loc').value = res.dropoffLocation || '';

    document.getElementById('form-res-days').value = res.totalDays || 1;
    document.getElementById('form-res-daily-rate').value = res.dailyRate || 0;
    document.getElementById('form-res-extra-fees').value = res.extraFees || 0;
    document.getElementById('form-res-total').value = res.totalAmount || 0;
    document.getElementById('form-res-deposit').value = res.depositAmount || 0;
    document.getElementById('form-res-paid').value = res.paidAmount || 0;
    document.getElementById('form-res-remaining').value = res.remainingAmount || 0;

    document.getElementById('form-res-pickup-km').value = res.pickupKm || 0;
    document.getElementById('form-res-fuel').value = res.fuelLevel || 'Dolu';
    document.getElementById('form-res-status').value = res.status || 'active';
    document.getElementById('form-res-payment-status').value = res.paymentStatus || 'partial';
    document.getElementById('form-res-payment-method').value = res.paymentMethod || 'Kredi Kartı';
    document.getElementById('form-res-notes').value = res.notes || '';

    this.hideCustomerAutocomplete();
    modal.classList.remove('hidden');
  },

  closeReservationModal() {
    document.getElementById('reservation-modal').classList.add('hidden');
    this.hideCustomerAutocomplete();
  },

  populateVehiclesDropdown() {
    const select = document.getElementById('form-res-vehicle');
    if (!select) return;
    const vehicles = this.data.vehicles || [];
    select.innerHTML = vehicles.map(v => `
      <option value="${v.id}" data-price="${v.dailyPrice}" data-km="${v.currentKm || 0}" data-plate="${v.plate}">
        ${v.plate} - ${v.brand} ${v.model} (${Number(v.dailyPrice).toLocaleString('tr-TR')} ₺/gün) - ${v.status === 'rented' ? '[ŞU AN KİRADA]' : '[Müsait]'}
      </option>
    `).join('');
  },

  populateLocationsDropdown() {
    const locs = this.data.settings.locations || ["Merkez Ofis", "Havalimanı"];
    const pickSelect = document.getElementById('form-res-pickup-loc');
    const dropSelect = document.getElementById('form-res-dropoff-loc');
    const opts = locs.map(l => `<option value="${this.escapeHtml(l)}">${this.escapeHtml(l)}</option>`).join('');
    if (pickSelect) pickSelect.innerHTML = opts;
    if (dropSelect) dropSelect.innerHTML = opts;
  },

  onVehicleSelectChange() {
    const select = document.getElementById('form-res-vehicle');
    const selectedOption = select.options[select.selectedIndex];
    if (!selectedOption) return;

    const price = parseFloat(selectedOption.getAttribute('data-price')) || 0;
    const km = parseFloat(selectedOption.getAttribute('data-km')) || 0;

    document.getElementById('form-res-daily-rate').value = price;
    if (!document.getElementById('form-res-pickup-km').value || document.getElementById('form-res-pickup-km').value == '0') {
      document.getElementById('form-res-pickup-km').value = km;
    }
    this.calculateRentalFees();
  },

  // Otomatik Gün & Ücret Hesaplama
  calculateRentalFees() {
    const pDate = document.getElementById('form-res-pickup-date').value;
    const dDate = document.getElementById('form-res-dropoff-date').value;

    let days = 1;
    if (pDate && dDate) {
      const start = new Date(pDate);
      const end = new Date(dDate);
      const diffTime = end - start;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      days = Math.max(1, diffDays);
    }
    document.getElementById('form-res-days').value = days;

    const dailyRate = parseFloat(document.getElementById('form-res-daily-rate').value) || 0;
    const extra = parseFloat(document.getElementById('form-res-extra-fees').value) || 0;
    const total = (days * dailyRate) + extra;
    document.getElementById('form-res-total').value = total;

    const paid = parseFloat(document.getElementById('form-res-paid').value) || 0;
    const remaining = Math.max(0, total - paid);
    document.getElementById('form-res-remaining').value = remaining;

    const statusSelect = document.getElementById('form-res-payment-status');
    if (total > 0 && remaining === 0) statusSelect.value = 'paid';
    else if (paid > 0 && remaining > 0) statusSelect.value = 'partial';
    else if (paid === 0) statusSelect.value = 'unpaid';
  },

  setFullPayment() {
    const total = parseFloat(document.getElementById('form-res-total').value) || 0;
    document.getElementById('form-res-paid').value = total;
    this.calculateRentalFees();
  },

  setDepositPercent(pct) {
    const total = parseFloat(document.getElementById('form-res-total').value) || 0;
    document.getElementById('form-res-paid').value = Math.round(total * (pct / 100));
    this.calculateRentalFees();
  },

  setNoPayment() {
    document.getElementById('form-res-paid').value = 0;
    this.calculateRentalFees();
  },

  // Müşteri Autocomplete (İsim, Telefon veya TC ile anında arama)
  handleCustomerInput(type) {
    const nameVal = document.getElementById('form-cust-name').value.trim().toLowerCase();
    const phoneVal = document.getElementById('form-cust-phone').value.trim();
    const tcVal = document.getElementById('form-cust-tc').value.trim();
    const dropdown = document.getElementById('cust-autocomplete-dropdown');

    const query = type === 'name' ? nameVal : (type === 'phone' ? phoneVal : tcVal);
    if (!query || query.length < 2) {
      this.hideCustomerAutocomplete();
      return;
    }

    const customers = this.data.customers || [];
    const matches = customers.filter(c => 
      (c.name && c.name.toLowerCase().includes(query)) ||
      (c.phone && c.phone.replace(/\D/g, '').includes(query.replace(/\D/g, ''))) ||
      (c.tcNo && c.tcNo.includes(query))
    );

    if (matches.length === 0) {
      this.hideCustomerAutocomplete();
      return;
    }

    dropdown.innerHTML = matches.map(c => `
      <div onclick="app.selectCustomerForForm('${c.id}')" class="p-3 hover:bg-blue-50 cursor-pointer border-b border-slate-100 last:border-0 flex items-center justify-between transition">
        <div>
          <div class="font-bold text-slate-900 text-sm">${this.escapeHtml(c.name)}</div>
          <div class="text-xs text-slate-500">${c.phone} • TC: ${c.tcNo || '--'}</div>
        </div>
        <span class="text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">Kayıtlı Müşteri</span>
      </div>
    `).join('');
    dropdown.classList.remove('hidden');
  },

  selectCustomerForForm(customerId) {
    const c = (this.data.customers || []).find(item => item.id === customerId);
    if (!c) return;
    this.selectedCustomerIdForForm = c.id;
    document.getElementById('form-cust-name').value = c.name;
    document.getElementById('form-cust-phone').value = c.phone;
    document.getElementById('form-cust-tc').value = c.tcNo || '';
    if (c.notes) {
      document.getElementById('form-res-notes').placeholder = `Müşteri Notu: ${c.notes}`;
    }
    this.hideCustomerAutocomplete();
    this.showToast(`${c.name} bilgileri yüklendi`, 'info');
  },

  hideCustomerAutocomplete() {
    const dropdown = document.getElementById('cust-autocomplete-dropdown');
    if (dropdown) dropdown.classList.add('hidden');
  },

  // Rezervasyon Formunu Kaydet (Otomatik Müşteri Kaydı ile)
  saveReservationForm(e) {
    if (e) e.preventDefault();

    const name = document.getElementById('form-cust-name').value.trim();
    const phone = document.getElementById('form-cust-phone').value.trim();
    const tcNo = document.getElementById('form-cust-tc').value.trim();

    const vehicleId = document.getElementById('form-res-vehicle').value;
    const vehicle = (this.data.vehicles || []).find(v => v.id === vehicleId);

    const pickupDate = document.getElementById('form-res-pickup-date').value;
    const pickupTime = document.getElementById('form-res-pickup-time').value;
    const pickupLocation = document.getElementById('form-res-pickup-loc').value;

    const dropoffDate = document.getElementById('form-res-dropoff-date').value;
    const dropoffTime = document.getElementById('form-res-dropoff-time').value;
    const dropoffLocation = document.getElementById('form-res-dropoff-loc').value;

    const totalDays = parseInt(document.getElementById('form-res-days').value) || 1;
    const dailyRate = parseFloat(document.getElementById('form-res-daily-rate').value) || 0;
    const extraFees = parseFloat(document.getElementById('form-res-extra-fees').value) || 0;
    const totalAmount = parseFloat(document.getElementById('form-res-total').value) || 0;
    const depositAmount = parseFloat(document.getElementById('form-res-deposit').value) || 0;
    const paidAmount = parseFloat(document.getElementById('form-res-paid').value) || 0;
    const remainingAmount = Math.max(0, totalAmount - paidAmount);

    const pickupKm = parseInt(document.getElementById('form-res-pickup-km').value) || (vehicle ? vehicle.currentKm : 0);
    const fuelLevel = document.getElementById('form-res-fuel').value;
    const status = document.getElementById('form-res-status').value;
    const paymentStatus = document.getElementById('form-res-payment-status').value;
    const paymentMethod = document.getElementById('form-res-payment-method').value;
    const notes = document.getElementById('form-res-notes').value.trim();

    if (!name || !phone || !vehicleId || !pickupDate || !dropoffDate) {
      alert('Lütfen Müşteri Adı, Telefonu, Araç ve Tarihleri eksiksiz doldurunuz.');
      return;
    }

    // 1. MÜŞTERİYİ OTOMATİK KAYDET (Rent A Car CRM)
    let customerId = this.selectedCustomerIdForForm;
    let existingCustomer = (this.data.customers || []).find(c => 
      c.id === customerId || 
      (c.phone && c.phone.replace(/\D/g, '') === phone.replace(/\D/g, '')) ||
      (tcNo && c.tcNo && c.tcNo === tcNo)
    );

    if (existingCustomer) {
      customerId = existingCustomer.id;
      existingCustomer.name = name;
      existingCustomer.phone = phone;
      if (tcNo) existingCustomer.tcNo = tcNo;
    } else {
      customerId = 'c-' + Date.now();
      const newCust = {
        id: customerId,
        name,
        phone,
        tcNo,
        licenseNo: '',
        notes: notes ? `İlk Kiralama Notu: ${notes}` : '',
        rating: 'Güvenilir',
        createdAt: new Date().toISOString()
      };
      if (!this.data.customers) this.data.customers = [];
      this.data.customers.push(newCust);
      this.showToast(`Yeni müşteri "${name}" otomatik kaydedildi`, 'success');
    }

    // 2. REZERVASYONU KAYDET
    const vehicleName = vehicle ? `${vehicle.brand} ${vehicle.model} (${vehicle.transmission})` : 'Kiralık Araç';
    const vehiclePlate = vehicle ? vehicle.plate : '';

    if (this.editingReservationId) {
      const idx = (this.data.reservations || []).findIndex(r => r.id === this.editingReservationId);
      if (idx !== -1) {
        this.data.reservations[idx] = {
          ...this.data.reservations[idx],
          customerId,
          customerName: name,
          customerPhone: phone,
          customerTc: tcNo,
          vehicleId,
          vehiclePlate,
          vehicleName,
          pickupDate,
          pickupTime,
          pickupLocation,
          dropoffDate,
          dropoffTime,
          dropoffLocation,
          totalDays,
          dailyRate,
          rentalTotal: totalDays * dailyRate,
          extraFees,
          totalAmount,
          depositAmount,
          paidAmount,
          remainingAmount,
          paymentStatus,
          paymentMethod,
          status,
          pickupKm,
          fuelLevel,
          notes
        };
      }
    } else {
      const newRes = {
        id: 'r-' + Date.now(),
        customerId,
        customerName: name,
        customerPhone: phone,
        customerTc: tcNo,
        vehicleId,
        vehiclePlate,
        vehicleName,
        pickupDate,
        pickupTime,
        pickupLocation,
        dropoffDate,
        dropoffTime,
        dropoffLocation,
        totalDays,
        dailyRate,
        rentalTotal: totalDays * dailyRate,
        extraFees,
        totalAmount,
        depositAmount,
        paidAmount,
        remainingAmount,
        paymentStatus,
        paymentMethod,
        status,
        pickupKm,
        dropoffKm: 0,
        fuelLevel,
        notes,
        createdAt: new Date().toISOString()
      };
      if (!this.data.reservations) this.data.reservations = [];
      this.data.reservations.push(newRes);
    }

    // 3. ARAÇ DURUMUNU GÜNCELLE
    if (vehicle) {
      if (status === 'active') {
        vehicle.status = 'rented';
      } else if (status === 'completed') {
        vehicle.status = 'available';
      }
    }

    this.saveData();
    this.closeReservationModal();
    this.render();
  },

  deleteReservation(id) {
    if (!confirm('Bu kiralama kaydını silmek istediğinize emin misiniz?')) return;
    const r = (this.data.reservations || []).find(item => item.id === id);
    if (r && r.vehicleId) {
      const v = (this.data.vehicles || []).find(item => item.id === r.vehicleId);
      if (v && v.status === 'rented') v.status = 'available';
    }
    this.data.reservations = (this.data.reservations || []).filter(item => item.id !== id);
    this.saveData();
    this.render();
    this.showToast('Kiralama kaydı silindi', 'info');
  },

  // -------------------------------------------------------------
  // ARAÇ (FİLO) MODAL & CRUD
  // -------------------------------------------------------------
  openNewVehicleModal() {
    this.editingVehicleId = null;
    document.getElementById('vehicle-modal-title').innerText = 'Yeni Araç Ekle';
    document.getElementById('vehicle-form').reset();
    document.getElementById('vehicle-modal').classList.remove('hidden');
  },

  editVehicle(id) {
    const v = (this.data.vehicles || []).find(item => item.id === id);
    if (!v) return;
    this.editingVehicleId = id;
    document.getElementById('vehicle-modal-title').innerText = 'Araç Bilgilerini Düzenle';

    document.getElementById('form-veh-plate').value = v.plate || '';
    document.getElementById('form-veh-brand').value = v.brand || '';
    document.getElementById('form-veh-model').value = v.model || '';
    document.getElementById('form-veh-year').value = v.year || 2024;
    document.getElementById('form-veh-fuel').value = v.fuel || 'Benzin';
    document.getElementById('form-veh-transmission').value = v.transmission || 'Otomatik';
    document.getElementById('form-veh-price').value = v.dailyPrice || 1000;
    document.getElementById('form-veh-km').value = v.currentKm || 0;
    document.getElementById('form-veh-status').value = v.status || 'available';
    document.getElementById('form-veh-notes').value = v.notes || '';

    document.getElementById('vehicle-modal').classList.remove('hidden');
  },

  closeVehicleModal() {
    document.getElementById('vehicle-modal').classList.add('hidden');
  },

  saveVehicleForm(e) {
    if (e) e.preventDefault();
    const plate = document.getElementById('form-veh-plate').value.trim().toUpperCase();
    const brand = document.getElementById('form-veh-brand').value.trim();
    const model = document.getElementById('form-veh-model').value.trim();
    const year = parseInt(document.getElementById('form-veh-year').value) || 2024;
    const fuel = document.getElementById('form-veh-fuel').value;
    const transmission = document.getElementById('form-veh-transmission').value;
    const dailyPrice = parseFloat(document.getElementById('form-veh-price').value) || 0;
    const currentKm = parseInt(document.getElementById('form-veh-km').value) || 0;
    const status = document.getElementById('form-veh-status').value;
    const notes = document.getElementById('form-veh-notes').value.trim();

    if (!plate || !brand || !model) {
      alert('Lütfen Plaka, Marka ve Modeli giriniz.');
      return;
    }

    if (this.editingVehicleId) {
      const idx = (this.data.vehicles || []).findIndex(v => v.id === this.editingVehicleId);
      if (idx !== -1) {
        this.data.vehicles[idx] = {
          ...this.data.vehicles[idx],
          plate, brand, model, year, fuel, transmission, dailyPrice, currentKm, status, notes
        };
      }
    } else {
      const newVeh = {
        id: 'v-' + Date.now(),
        plate, brand, model, year, fuel, transmission, dailyPrice, currentKm, status, notes
      };
      if (!this.data.vehicles) this.data.vehicles = [];
      this.data.vehicles.push(newVeh);
    }

    this.saveData();
    this.closeVehicleModal();
    this.render();
    this.showToast('Araç başarıyla kaydedildi', 'success');
  },

  deleteVehicle(id) {
    if (!confirm('Bu aracı silmek istediğinize emin misiniz?')) return;
    this.data.vehicles = (this.data.vehicles || []).filter(v => v.id !== id);
    this.saveData();
    this.render();
    this.showToast('Araç filodan silindi', 'info');
  },

  quickRentVehicle(vehicleId) {
    this.openNewReservationModal();
    document.getElementById('form-res-vehicle').value = vehicleId;
    this.onVehicleSelectChange();
  },

  // -------------------------------------------------------------
  // MÜŞTERİ MODAL & CRUD
  // -------------------------------------------------------------
  openNewCustomerModal() {
    this.editingCustomerId = null;
    document.getElementById('cust-modal-title').innerText = 'Yeni Müşteri Ekle';
    document.getElementById('customer-form').reset();
    this.pendingCustomerAvatar = null;
    document.getElementById('edit-cust-avatar-preview')?.classList.add('hidden');
    document.getElementById('customer-modal').classList.remove('hidden');
  },

  editCustomer(id) {
    const c = (this.data.customers || []).find(item => item.id === id);
    if (!c) return;
    this.editingCustomerId = id;
    document.getElementById('cust-modal-title').innerText = 'Müşteri Bilgilerini Düzenle';

    document.getElementById('edit-cust-name').value = c.name || '';
    document.getElementById('edit-cust-phone').value = c.phone || '';
    document.getElementById('edit-cust-tc').value = c.tcNo || '';
    document.getElementById('edit-cust-license').value = c.licenseNo || '';
    document.getElementById('edit-cust-occupation').value = c.occupation || '';
    document.getElementById('edit-cust-address').value = c.address || '';
    document.getElementById('edit-cust-notes').value = c.notes || '';
    this.pendingCustomerAvatar = c.profileImage || null;
    const avatarPreview = document.getElementById('edit-cust-avatar-preview');
    if (avatarPreview && c.profileImage) {
      avatarPreview.style.backgroundImage = `url("${c.profileImage}")`;
      avatarPreview.classList.remove('hidden');
    } else {
      avatarPreview?.classList.add('hidden');
    }
    document.getElementById('customer-modal').classList.remove('hidden');
  },

  closeCustomerModal() {
    document.getElementById('customer-modal').classList.add('hidden');
  },

  saveCustomerForm(e) {
    if (e) e.preventDefault();
    const name = document.getElementById('edit-cust-name').value.trim();
    const phone = document.getElementById('edit-cust-phone').value.trim();
    const tcNo = document.getElementById('edit-cust-tc').value.trim();
    const licenseNo = document.getElementById('edit-cust-license').value.trim();
    const occupation = document.getElementById('edit-cust-occupation').value.trim();
    const address = document.getElementById('edit-cust-address').value.trim();
    const notes = document.getElementById('edit-cust-notes').value.trim();

    if (!name || !phone) {
      alert('Lütfen Ad Soyad ve Telefon alanlarını doldurunuz.');
      return;
    }

    if (this.editingCustomerId) {
      const idx = (this.data.customers || []).findIndex(c => c.id === this.editingCustomerId);
      if (idx !== -1) {
        this.data.customers[idx] = {
          ...this.data.customers[idx],
          name, phone, tcNo, licenseNo, occupation, address, notes
        };
      }
    } else {
      const newCust = {
        id: 'c-' + Date.now(),
        name, phone, tcNo, licenseNo, occupation, address, notes,
        rating: 'Güvenilir',
        createdAt: new Date().toISOString()
      };
      if (!this.data.customers) this.data.customers = [];
      this.data.customers.push(newCust);
    }

    this.saveData();
    this.closeCustomerModal();
    this.render();
    this.showToast('Müşteri kaydedildi', 'success');
  },

  deleteCustomer(id) {
    if (!confirm('Bu müşteriyi silmek istediğinize emin misiniz?')) return;
    this.data.customers = (this.data.customers || []).filter(c => c.id !== id);
    this.saveData();
    this.render();
    this.showToast('Müşteri silindi', 'info');
  },

  quickReservationForCustomer(customerId) {
    this.openNewReservationModal();
    this.selectCustomerForForm(customerId);
  },

  // -------------------------------------------------------------
  // RENT A CAR WHATSAPP & SÖZLEŞME YAZDIRMA
  // -------------------------------------------------------------
  sendWhatsAppRental(resId) {
    const r = (this.data.reservations || []).find(item => item.id === resId);
    if (!r) return;

    const s = this.data.settings || {};
    const currency = s.currency || '₺';
    const bizName = s.businessName || 'Rent A Car';
    const cleanPhone = (r.customerPhone || '').replace(/\D/g, '');

    const waPhone = cleanPhone;

    const msg = `Sayın *${r.customerName}*,\n\n*${bizName}* araç kiralama rezervasyonunuz onaylanmıştır.\n\n🚗 *Araç:* ${r.vehicleName}\n🔢 *Plaka:* ${r.vehiclePlate}\n📅 *Alış:* ${this.formatDate(r.pickupDate)} Saat: ${r.pickupTime}\n📍 *Alış Yeri:* ${r.pickupLocation}\n📅 *İade:* ${this.formatDate(r.dropoffDate)} Saat: ${r.dropoffTime}\n📍 *İade Yeri:* ${r.dropoffLocation}\n⏱️ *Kira Süresi:* ${r.totalDays} Gün\n💰 *Toplam Kira:* ${Number(r.totalAmount).toLocaleString('tr-TR')} ${currency}\n💳 *Alınan Kapora:* ${Number(r.paidAmount).toLocaleString('tr-TR')} ${currency}\n💵 *Teslimde Kalan:* ${Number(r.remainingAmount).toLocaleString('tr-TR')} ${currency}\n🔒 *Teminat/Depozito:* ${Number(r.depositAmount).toLocaleString('tr-TR')} ${currency}\n\nİyi ve güvenli yolculuklar dileriz!`;

    window.open(`https://wa.me/${waPhone}?text=${encodeURI(msg)}`, '_blank');
  },

  sendDebtReminderWhatsApp(resId) {
    const r = (this.data.reservations || []).find(item => item.id === resId);
    if (!r) return;

    const s = this.data.settings || {};
    const currency = s.currency || '₺';
    const cleanPhone = (r.customerPhone || '').replace(/\D/g, '');

    const waPhone = cleanPhone;

    const msg = `Sayın *${r.customerName}*,\n\n${r.vehiclePlate} plakalı araca ait *${Number(r.remainingAmount).toLocaleString('tr-TR')} ${currency}* tutarındaki kalan bakiye ödemenizi hatırlatır, iyi günler dileriz.`;
    window.open(`https://wa.me/${waPhone}?text=${encodeURI(msg)}`, '_blank');
  },

  // Resmi Araç Kiralama Sözleşmesi ve Teslim Tutanağı
  printContract(resId) {
    try {
      const r = (this.data.reservations || []).find(item => item.id === resId);
      if (!r) {
        alert('Kiralama kaydı bulunamadı.');
        return;
      }

      const s = this.data.settings || {};
      const currency = s.currency || '₺';

      const setSafeText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.innerText = (val !== undefined && val !== null) ? val : '';
      };

      setSafeText('contract-biz-name', s.businessName || 'OtoRezerv Rent A Car');
      setSafeText('contract-biz-phone', s.businessPhone || '');
      setSafeText('contract-biz-address', s.businessAddress || '');

      setSafeText('contract-no', '#' + r.id);
      setSafeText('contract-date', new Date().toLocaleDateString('tr-TR'));

      setSafeText('contract-cust-name', r.customerName || 'Belirtilmedi');
      setSafeText('contract-cust-phone', r.customerPhone || 'Belirtilmedi');
      setSafeText('contract-cust-tc', r.customerTc || 'Belirtilmedi');

      setSafeText('contract-plate', r.vehiclePlate || 'PLAKA');
      setSafeText('contract-vehicle-name', r.vehicleName || 'Kiralık Araç');
      setSafeText('contract-pickup-date', `${this.formatDate(r.pickupDate)} ${r.pickupTime || ''} (${r.pickupLocation || 'Ofis'})`);
      setSafeText('contract-dropoff-date', `${this.formatDate(r.dropoffDate)} ${r.dropoffTime || ''} (${r.dropoffLocation || 'Ofis'})`);
      setSafeText('contract-days', `${r.totalDays || 1} Gün`);
      setSafeText('contract-pickup-km', `${r.pickupKm || 0} km`);
      setSafeText('contract-fuel', r.fuelLevel || 'Dolu');

      setSafeText('contract-daily-rate', `${Number(r.dailyRate || 0).toLocaleString('tr-TR')} ${currency}`);
      setSafeText('contract-total', `${Number(r.totalAmount || 0).toLocaleString('tr-TR')} ${currency}`);
      setSafeText('contract-paid', `${Number(r.paidAmount || 0).toLocaleString('tr-TR')} ${currency}`);
      setSafeText('contract-remaining', `${Number(r.remainingAmount || 0).toLocaleString('tr-TR')} ${currency}`);
      setSafeText('contract-deposit', `${Number(r.depositAmount || 0).toLocaleString('tr-TR')} ${currency}`);
      setSafeText('contract-terms', s.terms || 'Kiralama süresi boyunca trafik cezaları, HGS/OGS geçişleri ve yakıt kiracıya aittir. Araç teslim alındığı yakıt seviyesinde iade edilmelidir.');

      const modal = document.getElementById('contract-modal');
      if (modal) {
        modal.classList.remove('hidden');
      }
    } catch (err) {
      console.error('Sözleşme açılırken hata:', err);
      alert('Sözleşme formu yüklenirken hata oluştu: ' + err.message);
    }
  },

  closeContractModal() {
    document.getElementById('contract-modal').classList.add('hidden');
  },

  doPrintContract() {
    window.print();
  },

  // Excel CSV Dışa Aktar
  exportToCSV() {
    const list = this.data.reservations || [];
    if (list.length === 0) {
      alert('İndirilecek rezervasyon bulunamadı.');
      return;
    }

    const headers = ["Kayıt No", "Müşteri Adı", "Telefon", "TC No", "Plaka", "Araç", "Alış Tarihi", "Alış Yeri", "İade Tarihi", "İade Yeri", "Gün", "Günlük Fiyat", "Toplam Tutar", "Kapora", "Kalan", "Depozito", "Ödeme Durumu", "Durum"];
    const rows = list.map(r => [
      r.id,
      `"${(r.customerName || '').replace(/"/g, '""')}"`,
      `"${r.customerPhone || ''}"`,
      `"${r.customerTc || ''}"`,
      `"${r.vehiclePlate || ''}"`,
      `"${(r.vehicleName || '').replace(/"/g, '""')}"`,
      r.pickupDate || '',
      `"${r.pickupLocation || ''}"`,
      r.dropoffDate || '',
      `"${r.dropoffLocation || ''}"`,
      r.totalDays || 1,
      r.dailyRate || 0,
      r.totalAmount || 0,
      r.paidAmount || 0,
      r.remainingAmount || 0,
      r.depositAmount || 0,
      r.paymentStatus || '',
      r.status || ''
    ]);

    const csvContent = "\uFEFF" + [headers.join(";"), ...rows.map(e => e.join(";"))].join("\r\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rentacar_kiralamalar_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    this.showToast('Excel CSV indirildi', 'success');
  },

  exportBackupJSON() {
    const jsonStr = JSON.stringify(this.data, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rentacar_tam_yedek_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    this.showToast('Tam sistem yedeği indirildi', 'success');
  },

  importBackupJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        if (imported && (imported.reservations || imported.vehicles)) {
          this.data = imported;
          await this.saveData();
          this.render();
          this.showToast('Yedek başarıyla yüklendi!', 'success');
        } else {
          alert('Geçersiz dosya formatı.');
        }
      } catch (err) {
        alert('Dosya okunamadı: ' + err.message);
      }
    };
    reader.readAsText(file);
  },

  resetAllData() {
    if (confirm('DİKKAT: Tüm filo ve müşteri verileri silinip varsayılana dönecektir. Devam edilsin mi?')) {
      this.data = JSON.parse(JSON.stringify(DEFAULT_DATA));
      this.saveData();
      this.render();
      this.showToast('Sistem sıfırlandı', 'info');
    }
  },

  // Yardımcılar
  getRentalStatusBadge(status) {
    switch (status) {
      case 'active':
        return '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800"><span class="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse"></span> Kirada (Aktif)</span>';
      case 'reserved':
        return '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800"><span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Gelecek Rezerve</span>';
      case 'completed':
        return '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> İade Alındı</span>';
      case 'cancelled':
        return '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500">İptal</span>';
      default:
        return `<span class="px-2 py-0.5 rounded-full text-xs bg-slate-100 text-slate-600">${status}</span>`;
    }
  },

  getPaymentBadge(status, remaining, currency) {
    if (status === 'paid' || remaining <= 0) {
      return '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Tamamı Ödendi</span>';
    } else if (status === 'partial') {
      return '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Kapora Alındı</span>';
    } else {
      return '<span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Teslimatta Ödenecek</span>';
    }
  },

  formatDate(dateStr) {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
      return dateStr;
    } catch { return dateStr; }
  },

  getInitials(name) {
    if (!name) return 'RC';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  },

  escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  },

  bindEvents() {
    document.querySelectorAll('[data-tab-target]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setTab(btn.getAttribute('data-tab-target'));
      });
    });

    const searchRes = document.getElementById('res-search-input');
    if (searchRes) {
      searchRes.addEventListener('input', (e) => {
        this.searchQuery = e.target.value;
        this.renderReservationsList();
      });
    }

    const filterStatusEl = document.getElementById('res-filter-status');
    if (filterStatusEl) {
      filterStatusEl.addEventListener('change', (e) => {
        this.filterStatus = e.target.value;
        this.renderReservationsList();
      });
    }

    const searchCust = document.getElementById('customer-search-input');
    if (searchCust) {
      searchCust.addEventListener('input', () => {
        this.renderCustomersList();
      });
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#cust-autocomplete-container')) {
        this.hideCustomerAutocomplete();
      }
    });
  }
};

window.app = app;

document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
