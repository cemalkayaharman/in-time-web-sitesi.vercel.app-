(() => {
  const PAGE_LABELS = {
    home: 'Ana Sayfa',
    fleet: 'Ekonomik Filomuz',
    coverage: 'Kasko ve Güvence',
    business: 'Hakkımızda',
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
  const THEME_FIELDS = [
    ['theme.primaryColor', 'Ana koyu renk', false, false, 'color'],
    ['theme.accentColor', 'Vurgu rengi', false, false, 'color'],
    ['theme.surfaceColor', 'Açık zemin rengi', false, false, 'color']
  ];
  const LAYOUT_OPTIONS = {
    width: [['full', 'Tam genişlik'], ['wide', 'Geniş'], ['medium', 'Orta'], ['compact', 'Dar']],
    ratio: [['auto', 'Otomatik'], ['16:9', 'Yatay 16:9'], ['4:3', 'Yatay 4:3'], ['1:1', 'Kare'], ['3:4', 'Dikey 3:4']],
    fit: [['contain', 'Görselin tamamını göster'], ['cover', 'Alanı doldur, kırp']],
    position: [
      ['center', 'Orta'], ['top', 'Üst'], ['bottom', 'Alt'], ['left', 'Sol'], ['right', 'Sağ'],
      ['top left', 'Sol üst'], ['top right', 'Sağ üst'], ['bottom left', 'Sol alt'], ['bottom right', 'Sağ alt']
    ],
    frame: [['soft', 'İnce çerçeve'], ['none', 'Çerçevesiz'], ['strong', 'Belirgin çerçeve'], ['accent', 'Altın çerçeve']],
    radius: [['large', 'Yuvarlak'], ['medium', 'Orta'], ['small', 'Hafif'], ['none', 'Köşesiz']],
    alignment: [['center', 'Ortala'], ['left', 'Sola hizala'], ['right', 'Sağa hizala']]
  };
  const PAGE_VISUAL_GROUPS = Object.entries(PAGE_LABELS).map(([key, title]) => {
    const mainPlacements = key === 'home'
      ? [['hero', 'Ana görsel alanı'], ['after-hero', 'Ana bölümden sonra'], ['after-intro', 'Giriş bölümünden sonra']]
      : [['before-heading', 'Başlığın üstünde'], ['after-heading', 'Başlığın altında'], ['before-section', 'İçerik bölümünün üstünde'], ['after-section', 'İçerik bölümünün altında'], ['before-contact', 'İletişim alanının üstünde']];
    const secondaryPlacements = key === 'home'
      ? [['after-intro', 'Giriş bölümünden sonra'], ['after-link-rail', 'Bağlantı alanının altında'], ['before-contact', 'İletişim alanının üstünde']]
      : [['before-section', 'İçerik bölümünün üstünde'], ['after-heading', 'Başlığın altında'], ['after-section', 'İçerik bölümünün altında'], ['before-contact', 'İletişim alanının üstünde']];
    const imageField = (path, label, layoutPath, placements, clearPaths = []) => [
      path, label, false, false, 'image', { layoutPath, placements, clearPaths }
    ];
    const mainImagePath = key === 'home' ? 'visuals.backgroundImage' : `visuals.pages.${key}.image`;
    const mainLayoutPath = `visuals.pages.${key}.layout`;
    const secondaryLayoutPath = `visuals.pages.${key}.secondaryLayout`;
    return {
      title: `${title} Görselleri`,
      fields: [
        imageField(
          mainImagePath,
          `${title} ana görsel`,
          mainLayoutPath,
          mainPlacements,
          key === 'home' ? ['visuals.pages.home.image'] : []
        ),
        imageField(`visuals.pages.${key}.secondaryImage`, `${title} ikinci görsel`, secondaryLayoutPath, secondaryPlacements)
      ]
    };
  });
  const GROUPS = [
    { title: 'Marka ve İletişim', fields: BRAND_FIELDS },
    { title: 'Site Teması ve Genel Görünüm', fields: THEME_FIELDS },
    ...PAGE_VISUAL_GROUPS,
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

  function createField([path, labelText, multiline = false, , kind = 'text', options]) {
    const wrapper = document.createElement(kind === 'image' ? 'div' : 'label');
    wrapper.className = 'block';
    const label = document.createElement(kind === 'image' ? 'label' : 'span');
    label.className = 'block text-xs font-bold text-slate-700 mb-1.5';
    label.textContent = labelText;
    if (kind === 'image') {
      const current = getValue(path) || (path === 'visuals.backgroundImage' ? getValue('visuals.pages.home.image') : '');
      const preview = document.createElement('img');
      preview.className = 'mb-3 h-36 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain';
      preview.alt = `${labelText} önizlemesi`;
      preview.hidden = !current;
      if (current) preview.src = current;
      const url = document.createElement('input');
      url.type = 'text';
      url.id = `site-image-${path.replace(/[^a-z0-9-]/gi, '-')}`;
      url.placeholder = 'Görsel bağlantısı veya aşağıdan dosya yükleyin';
      url.value = current.startsWith('data:image/') ? '' : current;
      url.dataset.sitePath = path;
      url.dataset.siteImageUrl = 'true';
      url.className = 'w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500';
      const controls = document.createElement('div');
      controls.className = 'mt-2 flex flex-wrap items-center gap-3';
      const uploadButton = document.createElement('button');
      uploadButton.type = 'button';
      uploadButton.className = 'inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200';
      uploadButton.textContent = 'Görsel yükle';
      const file = document.createElement('input');
      file.type = 'file';
      file.accept = 'image/png,image/jpeg,image/webp';
      file.className = 'hidden';
      file.dataset.siteImageUpload = path;
      uploadButton.addEventListener('click', () => file.click());
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'rounded-xl px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50';
      remove.textContent = 'Görseli kaldır';
      remove.addEventListener('click', () => {
        setValue(path, '');
        options?.clearPaths?.forEach(clearPath => setValue(clearPath, ''));
        url.value = '';
        preview.removeAttribute('src');
        preview.hidden = true;
        file.value = '';
      });
      file.addEventListener('change', async () => {
        const selectedFile = file.files?.[0];
        if (!selectedFile) return;
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(selectedFile.type) || selectedFile.size > 12 * 1024 * 1024) {
          showStatus('PNG, JPEG veya WebP biçiminde, en fazla 12 MB boyutunda görsel seçin.', true);
          file.value = '';
          return;
        }
        try {
          const dataUrl = await compressImage(selectedFile);
          if (dataUrl.length > 250_000) throw new Error('Görsel çok büyük; daha küçük bir dosya seçip tekrar deneyin.');
          setValue(path, dataUrl);
          url.value = '';
          preview.src = dataUrl;
          preview.hidden = false;
        } catch (error) {
          showStatus(error.message || 'Görsel işlenemedi.', true);
          file.value = '';
        }
      });
      url.addEventListener('input', () => {
        const value = url.value.trim();
        if (!value) return;
        if (value.startsWith('/') && !value.startsWith('//') || /^https?:\/\//i.test(value)) {
          preview.src = value;
          preview.hidden = false;
          setValue(path, value);
        }
      });
      controls.append(uploadButton, remove, file);
      label.htmlFor = url.id;
      wrapper.append(label, preview, url, controls);
      if (options?.layoutPath) {
        const layout = document.createElement('div');
        layout.className = 'mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3';
        const layoutFields = [
          [`${options.layoutPath}.placement`, 'Sayfadaki yeri', false, false, 'select', options.placements],
          [`${options.layoutPath}.width`, 'Genişlik', false, false, 'select', LAYOUT_OPTIONS.width],
          [`${options.layoutPath}.ratio`, 'Görsel oranı', false, false, 'select', LAYOUT_OPTIONS.ratio],
          [`${options.layoutPath}.fit`, 'Görseli alana sığdırma', false, false, 'select', LAYOUT_OPTIONS.fit],
          [`${options.layoutPath}.position`, 'Kırpma konumu', false, false, 'select', LAYOUT_OPTIONS.position],
          [`${options.layoutPath}.frame`, 'Çerçeve', false, false, 'select', LAYOUT_OPTIONS.frame],
          [`${options.layoutPath}.radius`, 'Köşe görünümü', false, false, 'select', LAYOUT_OPTIONS.radius],
          [`${options.layoutPath}.alignment`, 'Hizalama', false, false, 'select', LAYOUT_OPTIONS.alignment]
        ];
        layoutFields.forEach(field => layout.append(createField(field)));
        wrapper.append(layout);
      }
      return wrapper;
    }

    const input = document.createElement(kind === 'select' ? 'select' : multiline ? 'textarea' : 'input');
    input.className = 'w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500';
    input.dataset.sitePath = path;
    if (kind === 'select') {
      input.replaceChildren(...(options || []).map(([value, text]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        return option;
      }));
      input.value = getValue(path) || options?.[0]?.[0] || '';
    } else if (kind === 'color') {
      input.type = 'color';
      input.value = getValue(path) || '#141a21';
    } else if (multiline) {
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
    status.classList.remove('hidden');
    status.textContent = message;
    status.className = `mb-4 rounded-xl px-4 py-3 text-sm ${isError ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`;
  }

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const source = new Image();
      const sourceUrl = URL.createObjectURL(file);
      source.onload = () => {
        URL.revokeObjectURL(sourceUrl);
        const scale = Math.min(1, 1000 / Math.max(source.width, source.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(source.width * scale));
        canvas.height = Math.max(1, Math.round(source.height * scale));
        const context = canvas.getContext('2d');
        if (!context) return reject(new Error('Görsel dönüştürme desteklenmiyor.'));
        context.drawImage(source, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(blob => {
          if (!blob) return reject(new Error('Görsel sıkıştırılamadı.'));
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('Görsel okunamadı.'));
          reader.readAsDataURL(blob);
        }, 'image/webp', 0.78);
      };
      source.onerror = () => {
        URL.revokeObjectURL(sourceUrl);
        reject(new Error('Görsel açılamadı.'));
      };
      source.src = sourceUrl;
    });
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
        if (field[2] || field[4] === 'image' || field[0] === 'brand.address' || field[0].endsWith('.body') || field[0].endsWith('.seoDescription')) {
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
      $('site-content-fields').querySelectorAll('[data-site-path]').forEach(input => {
        if (input.dataset.siteImageUrl && !input.value.trim()) return;
        setValue(input.dataset.sitePath, input.value);
      });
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
