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
  const pageKey = document.body.dataset.page || 'home';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  let whatsappDigits = toPhoneDigits('0506 093 33 09');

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
    return safeExternalUrl(path);
  }

  function setWordLines(content) {
    $$('[data-brand-line]').forEach(line => {
      const text = line.dataset.brandLine === 'name' ? content.brand.name : content.brand.signature;
      const words = String(text || '').trim().split(/\s+/).filter(Boolean);
      line.replaceChildren(...words.map(word => {
        const span = document.createElement('span');
        span.textContent = word;
        return span;
      }));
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
    const select = $('#delivery-location');
    if (select) {
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = 'Teslimat yeri seçin';
      select.replaceChildren(placeholder, ...locations.map(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        return option;
      }));
    }
    const list = $('#delivery-location-list');
    if (list) {
      list.replaceChildren(...locations.map(name => {
        const item = document.createElement('li');
        item.textContent = name;
        return item;
      }));
    }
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
      link.href = '/iletisim';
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
      applyBrand(result.data);
      applyPageContent(result.data);
      applySchema(result.data);
      renderLocations(result.data);
      renderFleet(result.vehicles);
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

  function initQuickRequest() {
    const form = $('#quick-request-form');
    if (!form) return;
    const pickup = $('#pickup-date');
    const returnDate = $('#return-date');
    const today = localDateString(new Date());
    pickup.min = today;
    returnDate.min = today;
    pickup.addEventListener('change', () => {
      returnDate.min = pickup.value || today;
      if (returnDate.value && returnDate.value < returnDate.min) returnDate.value = returnDate.min;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const number = whatsappDigits;
      const message = [
        'Merhaba, araç müsaitliği hakkında bilgi almak istiyorum.',
        `Teslimat yeri: ${$('#delivery-location').value}`,
        `Alış tarihi: ${pickup.value}`,
        `İade tarihi: ${returnDate.value}`,
        `Araç tercihi: ${$('#vehicle-preference').value.trim() || 'Belirtilmedi'}`
      ].join('\n');
      window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    });
  }

  initMenu();
  initQuickRequest();
  loadContent();
})();
