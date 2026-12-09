# 🚗 OtoRezerv Pro - Rent A Car & Araç Kiralama Yönetim Sistemi
### Kullanım Kılavuzu ve Özel Rent A Car Özellikleri Rehberi

Bu program; **Rent A Car (Araç Kiralama)** firmanız için özel olarak hazırlanmıştır. Müşteri bilgilerinizi (Ad, Telefon, T.C. Kimlik, Ehliyet) otomatik kaydeden, araç filonuzu, kiralamaları ve kapora/depozito/kalan ücret bilgilerini takip eden, **hem bilgisayarda hem de telefonda** çalışan modern bir yönetim sistemidir.

## 🌐 0. Herkese Açık Web Sitesi ve Yönetici Paneli

* Ana sayfadan ayrı olarak **Ekonomik Filomuz**, **Kasko ve Güvence**, **İşletmemiz**, **Konum** ve **İletişim** sayfaları bulunur.
* Yönetici paneli `/admin` adresindedir. Giriş ve içerik kaydı sunucuda doğrulanır; yönetici adı ve şifresi kaynak koda yazılmaz.
* Vercel projesinde `APP_USERNAME` ve `APP_PASSWORD` değişkenlerini yalnızca **Project Settings → Environment Variables** bölümünde tanımlayın. Veritabanı bağlantısı için `DATABASE_URL` da gerekir. Bu değerleri Git'e veya herkese açık dosyalara eklemeyin.
* Paneldeki **Web Sitesi** bölümü; marka ve iletişim bilgilerini, sayfa metinlerini, Google başlık/açıklamalarını ve teslimat noktalarını düzenler. Araç ekleme ve düzenleme mevcut **Araç Filosu** bölümünden yapılır.
* Arama motoru başlıkları, yerel işletme yapılandırılmış verisi, `robots.txt` ve `sitemap.xml` hazırdır. Google sıralaması ve arama sonucunda hangi görselin gösterileceği Google tarafından belirlenir; site içi düzenlemeler belirli bir sıra veya gösterim garantisi vermez.

---

## ❓ 1. Bilgisayarı ve Siyah Pencereyi Açık Tutmadan Nasıl Kullanılır?

Ofis dışındayken (örneğin havalimanında araç teslim ederken veya müşterideylen) **ofisteki bilgisayarınızı ve siyah pencereyi açık tutmak zorunda değilsiniz**. Bunun için 3 harika alternatifiniz vardır:

### 📱 YÖNTEM A: Telefonu Bağımsız Kullanma (Bilgisayar Tamamen Kapalıyken)
* Bu program telefonunuzun dahili hafızasını (LocalStorage & PWA) destekler.
* Telefonunuzun tarayıcısından uygulamayı açıp **"Ana Ekrana Ekle"** dediğinizde, program telefonunuzun içine kurulur.
* Artık ofisteki bilgisayarınız kapalı, fişi çekilmiş olsa bile telefonunuzdan yeni müşteri açabilir, araç kiralayabilir, WhatsApp mesajı atabilir ve sözleşme çıkarabilirsiniz.
* **Yedek Aktarımı:** Telefonunuzdan Ayarlar > *"Yedek İndir"* diyerek veritabanınızı tek tıkla alabilir, ofise geçince bilgisayara yükleyebilirsiniz.

### 🌐 YÖNTEM B: 7/24 Kesintisiz Ücretsiz Bulut Yayını (Vercel / Netlify / GitHub)
* Eğer hem bilgisayar hem telefon ortak çalışsın ama **ofis bilgisayarı kapalı kalsın** istiyorsanız, bu programı 7/24 internette açık kalan ücretsiz bir bulut servisine (Vercel, Netlify veya GitHub Pages) yükleyebiliriz.
* Size ait kalıcı bir adres olur (Örn: `https://firmaadiniz.vercel.app`).
* Bilgisayarınızı açık tutmaya **kesinlikle gerek kalmaz**; dünyanın her yerinden telefonunuzla ve bilgisayarınızla 7 gün 24 saat kesintisiz bağlanırsınız.

### 🔌 YÖNTEM C: Ofisteyken Canlı Wi-Fi / Tünel Bağlantısı
* Ofisteyken ve bilgisayarınız açıkken masaüstündeki **`OtoRezerv Pro (Rent A Car)`** kısayolunu açtığınızda ekrandaki QR kodu telefonunuza okutarak her iki cihazı anlık olarak senkronize edebilirsiniz.

---

## 📄 2. Resmi Araç Kiralama Sözleşmesi ve Teslim Tutanağı

Sözleşme penceresindeki eksik alan hatası giderildi ve yazdırma sistemi yenilendi:

1. Kiralamalar listesinde veya günün hareketleri bölümünde ilgili rezervasyonun yanındaki **Sözleşme (Dosya/Kağıt)** simgesine tıklayın.
2. Açılan ekranda resmi formatta:
   * **Kiracı Bilgileri:** Adı Soyadı, Telefon, T.C. Kimlik / Pasaport No
   * **Araç Bilgileri:** Plaka, Marka/Model, Çıkış Kilometresi, Yakıt Seviyesi
   * **Kiralama & Ücret Tablosu:** Günlük Fiyat, Kira Gün Sayısı, Toplam Ücret, Kapora, Teslimde Kalan ve Depozito/Teminat
   * **HGS & Trafik Cezası Taahhütnamesi**
   * **Yetkili Teslim Eden ve Kiracı İmza Alanları**
3. **"Sözleşmeyi Yazdır / PDF İndir"** butonuna basarak doğrudan A4 kağıdına yazdırabilir veya müşteriye göndermek üzere PDF olarak kaydedebilirsiniz.

---

## 🌟 3. Rent A Car Firmanıza Özel Temel Özellikler

* **👥 Otomatik Müşteri Kaydı (CRM):** Yeni kiralama açarken ismi, telefonu veya T.C. numarasını yazıp kaydettiğinizde müşteri otomatik rehbere eklenir. Bir sonraki sefere tek harfle tüm bilgileri otomatik dolar.
* **🚙 Araç Filosu & Müsaitlik:** Hangi araç boşta, hangisi kirada canlı takip edilir.
* **💰 Canlı Ücret & Gün Hesabı:** Alış-İade tarihi girilince gün sayısı ve kira bedeli otomatik çıkar. Kapora yazıldığında kalan tutar canlı hesaplanır.
* **💬 Tek Tıkla WhatsApp Onay Mesajı:** Müşterinin adına özel hazır araç teslim fişi tek tıkla WhatsApp'tan gönderilir.
* **📥 Excel (CSV) ve JSON Yedek:** Tüm kiralama listenizi tek tıkla Excel'e aktarabilirsiniz.
