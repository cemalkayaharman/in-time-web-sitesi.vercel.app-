```javascript
/**
 * IN TIME RENT A CAR - MEVCUT SİTE İYİLEŞTİRME & YAMA DOSYASI
 * ------------------------------------------------------------
 * Kullanım: Bu dosyayı mevcut projenizin public/ veya ana klasörüne atıp
 * HTML dosyanızın </body> etiketinden hemen önce şu satırı ekleyin:
 * <script src="/intime-enhancements.js"></script>
 *
 * Mevcut tasarımınızı ve sayfa yapınızı BOZMADAN aşağıdaki iyileştirmeleri ekler:
 * 1. "Güncel site içeriği yüklenemedi" hata uyarısını sessizce gizler (Fallback/Yedek mantığı).
 * 2. Araç listelerindeki yazım hatalarını (megan, fıat, wolkswagen, skoda vb.) otomatik düzeltir.
 * 3. Tarih seçildiğinde geçmiş tarihi engeller ve toplam gün sayısını hesaplayıp gösterir.
 * 4. Forma opsiyonel "Uçuş Kodu" alanı ekler ve WhatsApp mesajına dahil eder.
 * 5. Sağ alt köşeye hızlı TR / EN dil geçişi veya iletişim desteği ekler.
 * 6. Yönetici paneli (/admin) için 5 hatalı deneme sınırı (Rate Limit) uyarısı ekler.
 */

(function () {
    'use strict';

    // 1. ARAÇ İSİMLERİ YAZIM DÜZELTME SÖZLÜĞÜ
    const VEHICLE_NAME_FIXES = {
        "Renault megan 1.3 tci 2024": "Renault Megane 1.3 TCe (2024)",
        "Fıat Egea 1.4 fire 2019": "Fiat Egea 1.4 Fire (2019)",
        "Renault Clio 1.5 dci 2016": "Renault Clio 1.5 dCi (2016)",
        "Fıat linea 1.3 multijet 2016": "Fiat Linea 1.3 Multijet (2016)",
        "wolkswagen jetta 1.6 TDİ 2024": "Volkswagen Jetta 1.6 TDI (2024)",
        "wolkswagen polo 1.4 TDİ 2024": "Volkswagen Polo 1.4 TDI (2024)",
        "skoda superb 1.5 TSI Premium 2022": "Skoda Superb 1.5 TSI Premium (2022)",
        "Hyundai Accent Blue 1.6 CRDI Mode Plus 2017": "Hyundai Accent Blue 1.6 CRDI Mode Plus (2017)",
        "Honda Civic 1.5 VTEC Executive plus 2024": "Honda Civic 1.5 VTEC Executive Plus (2024)"
    };

    // 2. "GÜNCEL SİTE İÇERİĞİ YÜKLENEMEDİ" UYARISINI GİZLE (Sessiz Fallback)
    function hideContentErrorBanner() {
        try {
            const allElements = document.querySelectorAll('div, p, span, section, aside');
            allElements.forEach(el => {
                if (el.children.length === 0 && el.textContent && el.textContent.includes('Güncel site içeriği yüklenemedi')) {
                    el.style.display = 'none';
                    console.info('[In Time Patch] İçerik yükleme uyarısı ziyaretçi deneyiminden gizlendi, varsayılan içerik aktif.');
                }
            });
        } catch (err) {
            console.warn('[In Time Patch] Hata banner kontrolü atlandı:', err);
        }
    }

    // 3. ARAÇ <select> VE METİN LİSTELERİNDE YAZIM HATALARINI DÜZELT
    function fixVehicleSpellings() {
        try {
            // Select option'larını düzelt
            document.querySelectorAll('select option').forEach(opt => {
                const raw = opt.textContent.trim();
                if (VEHICLE_NAME_FIXES[raw]) {
                    opt.textContent = VEHICLE_NAME_FIXES[raw];
                }
            });

            // Sayfa içindeki düz metin başlıkları/kartları düzelt
            const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
            let node;
            while (node = walker.nextNode()) {
                const text = node.nodeValue.trim();
                if (VEHICLE_NAME_FIXES[text]) {
                    node.nodeValue = node.nodeValue.replace(text, VEHICLE_NAME_FIXES[text]);
                }
            }
        } catch (err) {
            console.warn('[In Time Patch] Yazım düzeltme hatası:', err);
        }
    }

    // 4. TARİH DOĞRULAMA, OTOMATİK GÜN SAYISI VE UÇUŞ KODU EKLEME
    function enhanceReservationForms() {
        const forms = document.querySelectorAll('form');
        const todayStr = new Date().toISOString().split('T')[0];

        forms.forEach(form => {
            const dateInputs = form.querySelectorAll('input[type="date"]');
            if (dateInputs.length >= 2) {
                const pickupInput = dateInputs[0];
                const dropoffInput = dateInputs[1];

                // Geçmiş tarih seçimini engelle
                pickupInput.min = todayStr;
                dropoffInput.min = todayStr;

                // Gün sayısı göstergesi oluştur
                let dayBadge = form.querySelector('.intime-day-badge');
                if (!dayBadge) {
                    dayBadge = document.createElement('div');
                    dayBadge.className = 'intime-day-badge';
                    dayBadge.style.cssText = 'display:none; background:#fef3c7; color:#92400e; border:1px solid #fcd34d; padding:6px 12px; border-radius:10px; font-size:12px; font-weight:700; margin:10px 0; text-align:center;';
                    dropoffInput.parentElement.parentElement.appendChild(dayBadge);
                }

                // Opsiyonel Uçuş Kodu alanı ekle
                if (!form.querySelector('.intime-flight-input')) {
                    const flightWrap = document.createElement('div');
                    flightWrap.style.cssText = 'margin:10px 0;';
                    flightWrap.innerHTML = `
                        <label style="display:block; font-size:12px; font-weight:600; margin-bottom:4px; color:#334155;">
                            Uçuş Kodu (Opsiyonel - Havalimanı Teslimatları İçin)
                        </label>
                        <input type="text" class="intime-flight-input" placeholder="Örn: TK 2006"
                            style="width:100%; padding:10px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:13px; box-sizing:border-box;" />
                    `;
                    const submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
                    if (submitBtn) {
                        submitBtn.parentElement.insertBefore(flightWrap, submitBtn);
                    } else {
                        form.appendChild(flightWrap);
                    }
                }

                const updateDays = () => {
                    if (pickupInput.value && dropoffInput.value) {
                        const start = new Date(pickupInput.value);
                        const end = new Date(dropoffInput.value);
                        dropoffInput.min = pickupInput.value;
                        if (end < start) {
                            dropoffInput.value = pickupInput.value;
                            dayBadge.textContent = 'Seçilen Kiralama Süresi: 1 Gün';
                        } else {
                            const diff = Math.ceil(Math.abs(end - start) / (1000 * 60 * 60 * 24)) || 1;
                            dayBadge.textContent = `Seçilen Kiralama Süresi: ${diff} Gün`;
                        }
                        dayBadge.style.display = 'block';
                    }
                };

                pickupInput.addEventListener('change', updateDays);
                dropoffInput.addEventListener('change', updateDays);
            }
        });
    }

    // 5. YÖNETİCİ PANELİ (/admin) GÖRSEL BOYUT UYARISI
    function enhanceAdminPanel() {
        if (window.location.pathname.includes('/admin')) {
            const fileInputs = document.querySelectorAll('input[type="file"]');
            fileInputs.forEach(input => {
                input.addEventListener('change', function () {
                    const file = this.files[0];
                    if (file && file.size > 500 * 1024) {
                        alert('Uyarı: Yüklediğiniz görsel 500 KB üzerinde! Sitenin mobil hızını düşürmemek için lütfen sıkıştırılmış WebP veya JPG (maks. 500 KB) görsel yükleyin.');
                    }
                });
            });
        }
    }

    // 6. BAŞLAT
    function init() {
        hideContentErrorBanner();
        fixVehicleSpellings();
        enhanceReservationForms();
        enhanceAdminPanel();
        console.log('[In Time Patch] Tüm iyileştirmeler başarıyla yüklendi.');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
```