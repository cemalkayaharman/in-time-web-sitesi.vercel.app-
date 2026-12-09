(() => {
  const PAGE_LABELS = {
    home: 'Ana Sayfa',
    fleet: 'Ekonomik Filomuz',
    coverage: 'Kasko ve Güvence',
    business: 'İşletmemiz',
    location: 'Konum',
    contact: 'İletişim'
  };
  const BRAND_FIELDS = [
    ['brand.name', 'Marka adı'],
    ['brand.signature', 'Logo altı isim'],
    ['brand.endorsement', 'Güvence ifadesi'],
    ['brand.logo', 'Logo dosya yolu veya görsel adresi'],
    ['brand.phone', 'Telefon numarası'],
    ['brand.whatsapp', 'WhatsApp numarası'],
    ['brand.address', 'Açık adres'],
    ['brand.facebookLabel', 'Facebook sayfa adı'],
    ['brand.facebookUrl', 'Facebook bağlantısı'],
    ['brand.instagramHandle', 'Instagram kullanıcı adı'],
    ['brand.instagramUrl', 'Instagram bağlantısı']
  ];
  const PAGE_FIELDS = [
    ['title', 'Sayfa başlığı'],
    ['intro', 'Giriş metni'],
    ['sectionTitle', 'İkinci bölüm başlığı'],
    ['body', 'Sayfa içeriği (paragraflar için boş satır kullanın)', true],
    ['seoTitle', 'Google başlığı'],
    ['seoDescription', 'Google açıklaması'],
    ['keywords', 'İlgili arama ifadeleri']
  ];
  const GROUPS = [
    { title: 'Marka ve İletişim', fields: BRAND_FIELDS },
    ...Object.entries(PAGE_LABELS).map(([key, title]) => ({
      title,
      fields: PAGE_FIELDS.map(([field, label, multiline]) => [`pages.${key}.${field}`, label, multiline])
    })),
    { title: 'Hızlı Rezervasyon Teslimat Noktaları', fields: [['deliveryLocations', 'Her satıra bir teslimat yeri yazın', true, true]] }
  ];
  const $ = id => document.getElementById(id);
  let content = null;
  let loading = false;

  function getValue(path) {
    if (path === 'deliveryLocations') return content.deliveryLocations.join('\n');
    return path.split('.').reduce((value, key) => value?.[key], content) || '';
  }

  function setValue(path, value) {
    if (path === 'deliveryLocations') {
      content.deliveryLocations = value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
      return;
    }
    const keys = path.split('.');
    const last = keys.pop();
    const target = keys.reduce((object, key) => object[key], content);
    target[last] = value.trim();
  }

  function createField([path, labelText, multiline = false]) {
    const wrapper = document.createElement('label');
    wrapper.className = 'block';
    const label = document.createElement('span');
    label.className = 'block text-xs font-bold text-slate-700 mb-1.5';
    label.textContent = labelText;
    const input = document.createElement(multiline ? 'textarea' : 'input');
    input.className = 'w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500';
    input.dataset.sitePath = path;
    if (multiline) {
      input.rows = path === 'deliveryLocations' ? 5 : 4;
      input.value = getValue(path);
    } else {
      input.type = 'text';
      input.value = getValue(path);
    }
    wrapper.append(label, input);
    return wrapper;
  }

  function showStatus(message, isError = false) {
    const status = $('site-content-status');
    status.textContent = message;
    status.className = `mb-4 rounded-xl px-4 py-3 text-sm ${isError ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`;
  }

  function renderFields() {
    const container = $('site-content-fields');
    container.replaceChildren();
    GROUPS.forEach(group => {
      const section = document.createElement('section');
      section.className = 'space-y-4';
      const heading = document.createElement('h4');
      heading.className = 'border-b border-slate-100 pb-2 text-sm font-extrabold text-slate-900';
      heading.textContent = group.title;
      const fields = document.createElement('div');
      fields.className = 'grid grid-cols-1 md:grid-cols-2 gap-4';
      group.fields.forEach(field => {
        const element = createField(field);
        if (field[2] || field[0] === 'brand.address' || field[0] === 'brand.logo' || field[0].endsWith('.body') || field[0].endsWith('.seoDescription')) {
          element.classList.add('md:col-span-2');
        }
        fields.append(element);
      });
      section.append(heading, fields);
      container.append(section);
    });
  }

  async function loadContent() {
    if (loading) return;
    loading = true;
    try {
      const response = await window.app.apiFetch('/api/site-content');
      if (!response.ok) throw new Error(response.status === 401 ? 'Oturum süresi doldu. Lütfen yeniden giriş yapın.' : 'Site içeriği yüklenemedi.');
      const result = await response.json();
      content = result.data;
      renderFields();
    } catch (error) {
      showStatus(error.message || 'Site içeriği yüklenemedi.', true);
      $('site-content-fields').replaceChildren();
    } finally {
      loading = false;
    }
  }

  async function saveContent(event) {
    event.preventDefault();
    if (!content) return showStatus('Kaydedilecek içerik yüklenmedi. Sayfayı yenileyip tekrar deneyin.', true);
    const button = $('site-content-form').querySelector('[type="submit"]');
    button.disabled = true;
    try {
      $('site-content-fields').querySelectorAll('[data-site-path]').forEach(input => setValue(input.dataset.sitePath, input.value));
      const response = await window.app.apiFetch('/api/site-content', {
        method: 'POST',
        body: JSON.stringify(content)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Site içeriği kaydedilemedi.');
      showStatus('Site içeriği kaydedildi. Herkese açık sayfalar yenilendiğinde güncel içerik gösterilecek.');
    } catch (error) {
      showStatus(error.message || 'Site içeriği kaydedilemedi.', true);
    } finally {
      button.disabled = false;
    }
  }

  window.app.renderSiteAdmin = () => {
    if (!content) loadContent();
  };
  $('site-content-form')?.addEventListener('submit', saveContent);
})();
