(() => {
  const PAGE_PATHS = {
    home: '/',
    fleet: '/ekonomik-filomuz',
    coverage: '/kasko-ve-guvence',
    business: '/isletmemiz',
    location: '/konum',
    contact: '/iletisim'
  };
  const DEFAULT_LOCATIONS = [
    'Nevşehir Kapadokya Havalimanı',
    'Gülşehir Otogar / Merkez Ofis',
    'Nevşehir Merkez',
    'Ürgüp',
    'Göreme',
    'Avanos',
    'Uçhisar',
    'Kayseri Havalimanı'
  ];
  const PAGE_LABELS = {
    home: 'Ana Sayfa',
    fleet: 'Ekonomik Filomuz',
    coverage: 'Kasko ve Güvence',
    business: 'Hakkımızda',
    location: 'Konum',
    contact: 'İletişim'
  };
  const pageKey = document.body.dataset.page || 'home';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  let whatsappDigits = toPhoneDigits('0506 093 33 09');
  let fleetVehicles = [];

  function toPhoneDigits(value) {
    const digits = String(value || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.startsWith('90')) return digits;
    return digits.startsWith('0') ? `90${digits.slice(1)}` : `90${digits}`;
  }

  function safeExternalUrl(value) {
    try {
      const url = new URL(String(value || ''));
      return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
    } catch {
      return '';
    }
  }

  function safeImageUrl(value) {
    const path = String(value || '');
    if (path.startsWith('/') && !path.startsWith('//')) return path;
    if (/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(path)) return path;
    return safeExternalUrl(path);
  }

  function setWordLines(content) {
    $$('[data-brand-line]').forEach(line => {
      const text = line.dataset.brandLine === 'name' ? content.brand.name : content.brand.signature;
      line.textContent = String(text || '').trim();
    });
  }

  function setAddress(content) {
    $$('[data-site-address]').forEach(element => {
      element.textContent = content.brand.address;
    });
    const mapLink = $('[data-map-link]');
    if (mapLink) {
      const url = new URL('https://www.google.com/maps/search/');
      url.searchParams.set('api', '1');
      url.searchParams.set('query', content.brand.address);
      mapLink.href = url.href;
    }
  }

  function setPhone(content) {
    const digits = toPhoneDigits(content.brand.phone);
    $$('[data-phone-link]').forEach(link => {
      link.href = digits ? `tel:+${digits}` : '#';
    });
    $$('[data-phone-number]').forEach(element => {
      element.textContent = content.brand.phone;
    });
    whatsappDigits = toPhoneDigits(content.brand.whatsapp);
    $$('[data-whatsapp-link]').forEach(link => {
      link.href = whatsappDigits ? `https://wa.me/${whatsappDigits}` : '#';
      if (!whatsappDigits) link.setAttribute('aria-disabled', 'true');
    });
  }

  function applyBrand(content) {
    setWordLines(content);
    $$('[data-brand-endorsement]').forEach(element => {
      element.textContent = content.brand.endorsement;
    });
    $$('[data-site-logo]').forEach(image => {
      const source = safeImageUrl(content.brand.logo);
      if (source) image.src = source;
    });
    $$('[data-facebook-label]').forEach(element => {
      element.textContent = content.brand.facebookLabel;
    });
    $$('[data-instagram-handle]').forEach(element => {
      element.textContent = `@${content.brand.instagramHandle.replace(/^@/, '')}`;
    });
    const facebookUrl = safeExternalUrl(content.brand.facebookUrl);
    const instagramUrl = safeExternalUrl(content.brand.instagramUrl);
    $$('[data-facebook-link]').forEach(link => {
      if (facebookUrl) link.href = facebookUrl;
      else link.hidden = true;
    });
    $$('[data-instagram-link]').forEach(link => {
      if (instagramUrl) link.href = instagramUrl;
      else link.hidden = true;
    });
    setAddress(content);
    setPhone(content);
  }

  function applyTheme(content) {
    const theme = content.theme || {};
    const root = document.documentElement;
    root.style.setProperty('--night', theme.primaryColor || '#111a28');
    root.style.setProperty('--red', theme.accentColor || '#d02b3b');
    root.style.setProperty('--red-dark', `color-mix(in srgb, ${theme.accentColor || '#d02b3b'} 82%, #000)`);
    root.style.setProperty('--paper', theme.surfaceColor || '#f4f6f8');
    root.style.setProperty('--site-surface', theme.surfaceColor || '#f4f6f8');
    root.style.setProperty('--site-background-image', 'none');
    const backgroundImage = safeImageUrl(content.visuals?.backgroundImage);
    if (backgroundImage) {
      root.style.setProperty('--site-background-image', `url("${backgroundImage.replace(/["\\\n\r]/g, '')}")`);
    }
    const themeColor = $('meta[name="theme-color"]');
    if (themeColor) themeColor.content = theme.primaryColor || '#111a28';
  }

  function applyPageVisual(content) {
    const visual = content.visuals?.pages?.[pageKey];
    const image = safeImageUrl(visual?.image);
    const position = ['center', 'top', 'bottom', 'left', 'right'].includes(visual?.position) ? visual.position : 'center';
    if (image && pageKey === 'home') {
      const hero = $('.home-hero');
      if (hero) hero.style.setProperty('--home-hero-image', `url("${image.replace(/["\\\n\r]/g, '')}")`);
    } else if (image) {
      const target = $('.business-hero, .page-heading');
      if (target?.parentNode) {
        const figure = document.createElement('figure');
        figure.className = 'managed-page-visual shell';
        const img = document.createElement('img');
        img.src = image;
        img.alt = `${PAGE_LABELS[pageKey] || 'Sayfa'} üst görseli`;
        img.style.objectPosition = position;
        figure.append(img);
        target.parentNode.insertBefore(figure, target);
      }
    }
    const secondaryImage = safeImageUrl(visual?.secondaryImage);
    if (!secondaryImage) return;
    const figure = document.createElement('figure');
    figure.className = 'managed-page-visual managed-page-visual-secondary shell';
    const img = document.createElement('img');
    img.src = secondaryImage;
    img.alt = `${PAGE_LABELS[pageKey] || 'Sayfa'} içerik görseli`;
    img.style.objectPosition = position;
    figure.append(img);
    const target = pageKey === 'home'
      ? $('.link-rail')
      : pageKey === 'fleet'
        ? $('.fleet-section')
        : pageKey === 'coverage'
          ? $('.coverage-detail')
          : pageKey === 'business'
            ? $('.business-copy')
            : pageKey === 'location'
              ? $('.location-layout')
              : $('.contact-layout');
    if (target?.parentNode) target.parentNode.insertBefore(figure, target);
  }

  function setBodyText(container, value) {
    const paragraphs = String(value || '').split(/\n\s*\n/).map(part => part.trim()).filter(Boolean);
    container.replaceChildren(...paragraphs.map(text => {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      return paragraph;
    }));
  }

  function applyPageContent(content) {
    const page = content.pages?.[pageKey];
    if (!page) return;
    $$('[data-page-title]').forEach(element => {
      element.textContent = page.title;
    });
    $$('[data-page-intro]').forEach(element => {
      element.textContent = page.intro;
    });
    $$('[data-page-section-title]').forEach(element => {
      element.textContent = page.sectionTitle;
    });
    $$('[data-page-body]').forEach(element => setBodyText(element, page.body));
    document.title = page.seoTitle || page.title;
    const description = $('meta[name="description"]');
    if (description) description.content = page.seoDescription;
    const keywords = $('meta[name="keywords"]');
    if (keywords) keywords.content = page.keywords;
    const ogTitle = $('meta[property="og:title"]');
    if (ogTitle) ogTitle.content = page.seoTitle || page.title;
    const ogDescription = $('meta[property="og:description"]');
    if (ogDescription) ogDescription.content = page.seoDescription;
    const image = safeImageUrl(content.brand.logo);
    ['og:image', 'twitter:image'].forEach(property => {
      let meta = $(`meta[property="${property}"], meta[name="${property}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        if (property.startsWith('og:')) meta.setAttribute('property', property);
        else meta.setAttribute('name', property);
        document.head.append(meta);
      }
      if (image) meta.content = new URL(image, location.origin).href;
    });
    const canonical = $('link[rel="canonical"]');
    if (canonical) canonical.href = `https://intimerentacar.com${PAGE_PATHS[pageKey] || '/'}`;
  }

  function applySchema(content) {
    const schema = $('#business-schema');
    if (!schema) return;
    const phone = toPhoneDigits(content.brand.phone);
    const logo = safeImageUrl(content.brand.logo);
    const url = new URL('https://www.google.com/maps/search/');
    url.searchParams.set('api', '1');
    url.searchParams.set('query', content.brand.address);
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'CarRental',
      name: content.brand.name,
      url: 'https://intimerentacar.com/',
      logo: logo ? new URL(logo, location.origin).href : undefined,
      telephone: phone ? `+${phone}` : undefined,
      address: {
        '@type': 'PostalAddress',
        streetAddress: content.brand.address,
        addressLocality: 'Gülşehir',
        addressRegion: 'Nevşehir',
        addressCountry: 'TR'
      },
      areaServed: content.deliveryLocations,
      sameAs: [safeExternalUrl(content.brand.facebookUrl), safeExternalUrl(content.brand.instagramUrl)].filter(Boolean),
      hasMap: url.href
    });
  }

  function renderLocations(content) {
    const locations = Array.isArray(content.deliveryLocations) && content.deliveryLocations.length
      ? content.deliveryLocations
      : DEFAULT_LOCATIONS;
    const list = $('#delivery-location-list');
    if (list) {
      list.replaceChildren(...locations.map(name => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      }));
    }
    renderMapMarkers(locations);
    renderLocationSelects(locations);
  }

  function renderLocationSelects(locations) {
    $$('[data-location-select]').forEach(select => {
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = select.dataset.locationSelect === 'pickup'
        ? 'Alış noktası seçin'
        : 'İade noktası seçin';
      select.replaceChildren(placeholder, ...locations.map(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        return option;
      }));
    });
  }

  function mapPosition(name, index, length) {
    const value = name.toLocaleLowerCase('tr');
    const known = [
      [/kayseri.*havalimanı/, 88, 17],
      [/nevşehir.*havalimanı|kapadokya.*havalimanı/, 29, 22],
      [/avanos/, 57, 30],
      [/gülşehir|merkez ofis|otogar/, 19, 62],
      [/nevşehir merkez/, 45, 54],
      [/ürgüp/, 76, 48],
      [/göreme/, 67, 67],
      [/uçhisar/, 46, 77]
    ].find(([pattern]) => pattern.test(value));
    if (known) return known.slice(1);
    const angle = (Math.PI * 2 * index / Math.max(length, 1)) - Math.PI / 2;
    return [50 + Math.cos(angle) * 34, 50 + Math.sin(angle) * 31];
  }

  function renderMapMarkers(locations) {
    const map = $('[data-delivery-map]');
    if (!map) return;
    map.querySelectorAll('.map-marker').forEach(marker => marker.remove());
    locations.forEach((name, index) => {
      const marker = document.createElement('a');
      const [x, y] = mapPosition(name, index, locations.length);
      const url = new URL('https://www.google.com/maps/search/');
      url.searchParams.set('api', '1');
      url.searchParams.set('query', name);
      marker.className = 'map-marker';
      marker.href = url.href;
      marker.target = '_blank';
      marker.rel = 'noopener noreferrer';
      marker.style.left = `${x}%`;
      marker.style.top = `${y}%`;
      marker.title = `${name} - haritada görüntüle`;
      marker.setAttribute('aria-label', `${name} teslimat noktası; haritada aç`);
      const dot = document.createElement('span');
      dot.className = 'map-marker-dot';
      const label = document.createElement('span');
      label.className = 'map-marker-label';
      label.textContent = name.length > 20 ? `${name.slice(0, 18)}…` : name;
      marker.append(dot, label);
      map.append(marker);
    });
  }

  function vehicleLabel(vehicle) {
    return [vehicle.brand, vehicle.model, vehicle.year].filter(Boolean).join(' ');
  }

  function renderVehicleOptions(vehicles) {
    const validVehicles = Array.isArray(vehicles) ? vehicles.filter(vehicle => vehicle.brand && vehicle.model) : [];
    $$('[data-vehicle-select]').forEach(select => {
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = 'Araç seçin';
      select.replaceChildren(placeholder, ...validVehicles.map(vehicle => {
        const option = document.createElement('option');
        option.value = vehicleLabel(vehicle);
        option.textContent = vehicleLabel(vehicle);
        return option;
      }));
    });
  }

  function renderFleet(vehicles) {
    const list = $('#public-fleet');
    if (!list) return;
    const publicVehicles = Array.isArray(vehicles) ? vehicles.filter(vehicle => vehicle.brand && vehicle.model) : [];
    if (!publicVehicles.length) {
      const empty = document.createElement('p');
      empty.className = 'fleet-empty';
      empty.textContent = 'Araç seçenekleri ve müsaitlik hakkında bilgi almak için bizimle iletişime geçin.';
      list.replaceChildren(empty);
      return;
    }
    list.replaceChildren(...publicVehicles.map((vehicle, index) => {
      const article = document.createElement('article');
      article.className = 'fleet-card';
      const top = document.createElement('div');
      top.className = 'vehicle-topline';
      const category = document.createElement('span');
      category.className = 'vehicle-class';
      category.textContent = 'Kiralık araç';
      const number = document.createElement('span');
      number.className = 'vehicle-index';
      number.textContent = String(index + 1).padStart(2, '0');
      top.append(category, number);
      const title = document.createElement('h3');
      title.textContent = `${vehicle.brand} ${vehicle.model}`;
      const details = document.createElement('div');
      details.className = 'vehicle-details';
      [vehicle.year, vehicle.fuel, vehicle.transmission].filter(Boolean).forEach(detail => {
        const item = document.createElement('span');
        item.textContent = detail;
        details.append(item);
      });
      const link = document.createElement('a');
      link.className = 'vehicle-contact';
      link.href = '#availability-dialog';
      link.dataset.availabilityVehicle = vehicleLabel(vehicle);
      link.textContent = 'Müsaitliği sor';
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      link.append(arrow);
      article.append(top, title, details, link);
      return article;
    }));
  }

  function showContentWarning() {
    const warning = $('[data-site-error]');
    if (!warning) return;
    warning.textContent = 'Güncel site içeriği yüklenemedi. İletişim ve araç müsaitliği bilgilerini telefonla teyit edin.';
    warning.hidden = false;
  }

  async function loadContent() {
    $$('[data-current-year]').forEach(element => {
      element.textContent = String(new Date().getFullYear());
    });
    try {
      const response = await fetch('/api/public-content', { cache: 'no-store', credentials: 'same-origin' });
      if (!response.ok) throw new Error(`Site içeriği alınamadı (${response.status})`);
      const result = await response.json();
      fleetVehicles = Array.isArray(result.vehicles) ? result.vehicles : [];
      applyBrand(result.data);
      applyTheme(result.data);
      applyPageContent(result.data);
      applyPageVisual(result.data);
      applySchema(result.data);
      renderLocations(result.data);
      renderFleet(result.vehicles);
      renderVehicleOptions(fleetVehicles);
      $$('[data-current-year]').forEach(element => {
        element.textContent = String(new Date().getFullYear());
      });
    } catch (error) {
      console.error('Site içeriği yüklenemedi:', error);
      showContentWarning();
      const list = $('#public-fleet');
      if (list) {
        list.replaceChildren();
        const warning = document.createElement('p');
        warning.className = 'fleet-empty';
        warning.textContent = 'Araç bilgileri yüklenemedi. Lütfen müsaitlik için iletişime geçin.';
        list.append(warning);
      }
    }
  }

  function initMenu() {
    const button = $('.menu-toggle');
    const nav = $('#primary-nav');
    if (!button || !nav) return;
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('is-open', !expanded);
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) {
        button.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        button.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }

  function localDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function formatDate(value) {
    if (!value) return '';
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric' })
      .format(new Date(year, month - 1, day));
  }

  function rentalMessage(values) {
    return [
      'Merhaba, araç müsaitliği hakkında bilgi almak istiyorum.',
      `Araç: ${values.vehicle}`,
      `Alış: ${formatDate(values.pickupDate)} saat ${values.pickupTime}`,
      `Alış noktası: ${values.pickupLocation}`,
      `İade: ${formatDate(values.returnDate)} saat ${values.returnTime}`,
      `İade noktası: ${values.returnLocation}`
    ].join('\n');
  }

  function openWhatsAppRequest(values) {
    if (!whatsappDigits) {
      window.location.href = '/iletisim';
      return;
    }
    const url = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(rentalMessage(values))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function validateRentalPeriod(form) {
    const pickupDate = $('[name="pickupDate"]', form);
    const pickupTime = $('[name="pickupTime"]', form);
    const returnDate = $('[name="returnDate"]', form);
    const returnTime = $('[name="returnTime"]', form);
    const complete = pickupDate.value && pickupTime.value && returnDate.value && returnTime.value;
    const invalid = Boolean(complete && (returnDate.value < pickupDate.value ||
      (returnDate.value === pickupDate.value && returnTime.value <= pickupTime.value)));
    returnTime.setCustomValidity(invalid ? 'İade zamanı alış zamanından sonra olmalıdır.' : '');
    return !invalid;
  }

  function formRentalValues(form) {
    return {
      vehicle: $('[name="vehicle"]', form).value,
      pickupDate: $('[name="pickupDate"]', form).value,
      pickupTime: $('[name="pickupTime"]', form).value,
      pickupLocation: $('[name="pickupLocation"]', form).value,
      returnDate: $('[name="returnDate"]', form).value,
      returnTime: $('[name="returnTime"]', form).value,
      returnLocation: $('[name="returnLocation"]', form).value
    };
  }

  function setRentalDateLimits(form) {
    const pickupDate = $('[name="pickupDate"]', form);
    const returnDate = $('[name="returnDate"]', form);
    const today = localDateString(new Date());
    pickupDate.min = today;
    returnDate.min = today;
    pickupDate.addEventListener('change', () => {
      returnDate.min = pickupDate.value || today;
      if (returnDate.value && returnDate.value < returnDate.min) returnDate.value = returnDate.min;
      validateRentalPeriod(form);
    });
    form.addEventListener('input', () => validateRentalPeriod(form));
    form.addEventListener('change', () => validateRentalPeriod(form));
  }

  function initQuickRequest() {
    const form = $('#quick-request-form');
    if (!form) return;
    setRentalDateLimits(form);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!validateRentalPeriod(form) || !form.reportValidity()) return;
      openWhatsAppRequest(formRentalValues(form));
    });
  }

  function initAvailabilityDialog() {
    const dialog = document.createElement('dialog');
    dialog.id = 'availability-dialog';
    dialog.className = 'availability-dialog';
    dialog.setAttribute('aria-labelledby', 'availability-dialog-title');
    dialog.innerHTML = `
      <div class="availability-dialog-head">
        <div><span class="availability-kicker">REZERVASYON TALEBİ</span><h2 id="availability-dialog-title">Araç müsaitliğini sorun</h2></div>
        <button type="button" class="availability-close" aria-label="Pencereyi kapat">×</button>
      </div>
      <p class="availability-lead">Tarih, saat ve teslimat noktalarını seçin. Bilgiler WhatsApp mesajınıza eklenecek.</p>
      <form class="availability-form">
        <label class="field"><span>Araç</span><select name="vehicle" data-vehicle-select required><option value="">Araç seçin</option></select></label>
        <div class="field-row">
          <label class="field"><span>Alış tarihi</span><input type="date" name="pickupDate" required></label>
          <label class="field"><span>Alış saati</span><input type="time" name="pickupTime" required></label>
        </div>
        <label class="field"><span>Alış teslimat noktası</span><select name="pickupLocation" data-location-select="pickup" required><option value="">Alış noktası seçin</option></select></label>
        <div class="field-row">
          <label class="field"><span>İade tarihi</span><input type="date" name="returnDate" required></label>
          <label class="field"><span>İade saati</span><input type="time" name="returnTime" required></label>
        </div>
        <label class="field"><span>İade teslimat noktası</span><select name="returnLocation" data-location-select="return" required><option value="">İade noktası seçin</option></select></label>
        <button class="button button-red request-submit" type="submit">WhatsApp'ta talep oluştur <span aria-hidden="true">→</span></button>
      </form>`;
    document.body.append(dialog);
    const form = $('.availability-form', dialog);
    setRentalDateLimits(form);
    $('.availability-close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      const trigger = document.activeElement;
      if (trigger?.matches('[data-availability-vehicle]')) trigger.focus();
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!validateRentalPeriod(form) || !form.reportValidity()) return;
      openWhatsAppRequest(formRentalValues(form));
      dialog.close();
    });
    document.addEventListener('click', event => {
      const trigger = event.target.closest('[data-availability-vehicle]');
      if (!trigger) return;
      event.preventDefault();
      renderVehicleOptions(fleetVehicles);
      const select = $('[name="vehicle"]', form);
      const requestedVehicle = trigger.dataset.availabilityVehicle;
      select.value = [...select.options].some(option => option.value === requestedVehicle)
        ? requestedVehicle
        : '';
      const pickupDate = $('[name="pickupDate"]', form);
      const returnDate = $('[name="returnDate"]', form);
      if (!pickupDate.value) pickupDate.value = localDateString(new Date());
      if (!returnDate.value || returnDate.value <= pickupDate.value) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        returnDate.value = localDateString(tomorrow);
      }
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else window.location.href = '/iletisim';
    });
  }

  initMenu();
  initQuickRequest();
  initAvailabilityDialog();
  loadContent();
})();
