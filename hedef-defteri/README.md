# 📒 Hedef Defteri

## 🎯 Projenin Amacı

Plan yapmakta, özellikle ders çalışmayı planlamakta zorlandığım için geliştirdiğim bu proje, tarayıcıda çalışan bir **günlük plan ve görev takip uygulamasıdır**. Kullanıcılar ders, spor ve kişisel hedeflerini **planlayabilir, çalışma süresini ölçebilir ve ilerlemesini takip edebilir**.

Uygulama **kurulum ve hesap gerektirmez**. Veriler yalnızca kullanılan tarayıcıda saklanır.

---

## 🛠️ Kullanılan Teknolojiler

<a href="https://developer.mozilla.org/en-US/docs/Web/HTML"><img src="https://skillicons.dev/icons?i=html" alt="HTML" title="HTML" height="48"></a>
<a href="https://developer.mozilla.org/en-US/docs/Web/CSS"><img src="https://skillicons.dev/icons?i=css" alt="CSS" title="CSS" height="48"></a>
<a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://skillicons.dev/icons?i=js" alt="JavaScript" title="JavaScript" height="48"></a>

- **HTML** – Sayfanın iskeleti
- **CSS** – Temalar, renkler ve telefona uyumlu tasarım
- **JavaScript** – Uygulamanın tüm mantığı (framework kullanılmadı)
- **localStorage** – Verilerin tarayıcıda saklanması
- **Google Fonts** – Fraunces ve IBM Plex yazı tipleri

---

## ✨ Özellikler

**📅 Planlama**
- Hazır kategoriler ve kendi oluşturduğun kategoriler
- Görev içinde işaretlenebilir adımlar
- Gün şablonları ve tekrar eden görevler
- Konuları günlere dağıtan **sınav planlayıcı**
- Görevi yarına veya seçilen güne taşıma

**⏱️ Çalışma**
- "5 dakika başla", pomodoro ve serbest sayaç
- Tam ekran **odak modu** ve günlük zaman çizelgesi
- Biten konular için 1, 7 ve 30 gün sonrasına tekrar ekleme

**📊 Takip**
- Görevlerin günün içindeki payını gösteren ilerleme şeridi
- Seri, joker hakkı ve rozetler
- Haftalık özet ve tüm günlerde arama

**🎨 Kişiselleştirme**
- Sistem, Kâğıt, Gece ve Sepya zeminleri
- Hazır renkler veya istediğin ton
- Her gün değişen motivasyon cümlesi

---

## 🏗️ Kod Yapısının Açıklaması

📄 **index.html** – Sayfa iskeleti

📂 **css/** – Görünüm
- `themes.css` – Kâğıt, Gece ve Sepya renkleri
- `base.css` – Temel yazı ve sayfa ayarları
- `components.css` – Düğme, kart ve pencereler
- `features.css` – Özelliklere ait stiller
- `responsive.css` – Telefon düzeni ve kompakt görünüm

📂 **js/core/** – Veri ve hesaplar
- `theme.js` – Sayfa çizilmeden önce temayı uygular
- `storage.js` – Veriyi tarayıcıda saklar
- `constants.js` – Kategoriler, rozetler ve sabit değerler
- `dates.js` – Tarih yardımcıları
- `state.js` – Uygulamanın durumu, yükleme ve kaydetme
- `weights.js` – Görev ağırlığı ve zorluk hesabı
- `stats.js` – Yüzde, seri, joker ve rozet hesapları
- `tasks.js` – Görev ekleme, düzenleme, tamamlama, silme
- `helpers.js` – Ortak yardımcılar

📂 **js/features/** – Her özellik kendi dosyasında
- `daily-line.js` – Günün cümlesi
- `timer.js` – Zamanlayıcı ve pomodoro
- `reminders.js` – Hatırlatıcılar
- `calendar-export.js` – Takvime aktarma (.ics)
- `backup.js` – JSON yedeği alma ve yükleme
- `social.js` – Skor tahtası ve takip
- `appearance.js` – Tema, renk ve yoğunluk seçimi
- `steps.js` – Görev içindeki adımlar
- `move-task.js` – Görevi başka güne taşıma
- `repeat.js` – Tekrarlanan görevler
- `templates.js` – Gün şablonları
- `drag-sort.js` – Sürükleyerek sıralama
- `timeline.js` – Zaman çizelgesi
- `focus-mode.js` – Odak modu
- `search.js` – Arama
- `carry-over.js` – Dünden kalanlar ve yoğun gün uyarısı
- `study-plan.js` – Sınav planlayıcı ve konu tekrarı
- `day-note.js` – Gün sonu notu
- `weight.js` – Kilo takibi

📂 **js/ui/** – Ekranlar ve olaylar
- `long-press.js` – Kısa dokunma ve basılı tutma
- `components.js` – İlerleme şeridi ve görev kartı
- `ribbon-tip.js` – Şerit ipucu
- `tabs.js` – Bugün, Özet, Rozetler ve Sosyal ekranları
- `bottom-nav.js` – Telefondaki alt çubuk ve ikonlar
- `modals.js` – Açılan pencereler
- `render.js` – Ekranı çizen ana fonksiyon
- `events.js` – Düğme ve form olayları

📄 **js/main.js** – Uygulamayı başlatır

📂 **ekran-goruntuleri/** – README görselleri

📄 **CHANGELOG.md** – Adım adım yapılan değişiklikler

Her gün `tasks:YYYY-AA-GG` anahtarıyla ayrı kaydedilir. Görevlerin süre ve zorluğa göre bir **ağırlığı** vardır; günün yüzdesi, tamamlanan ağırlığın toplam ağırlığa oranıdır.

---

## 🖼️ Örnek Ekran Görüntüleri

🔹 **Bugün Ekranı**

![Bugün ekranı](ekran-goruntuleri/bugun.png)

| 🔹 Telefon | 🔹 Görünüm Ayarları | 🔹 Odak Modu |
|---|---|---|
| ![Telefon görünümü](ekran-goruntuleri/mobil.png) | ![Görünüm ayarları](ekran-goruntuleri/gorunum.png) | ![Odak modu](ekran-goruntuleri/odak.png) |

---

## ▶️ Nasıl Çalıştırılır?

1. Yeşil **Code** düğmesinden **Download ZIP** ile projeyi indir ve aç.
2. `index.html` dosyasını tarayıcıda aç.
3. **＋** ile görev ekle. Yuvarlağa kısa dokununca görev başlar, basılı tutunca tamamlanır.

---

## ⚠️ Bilinen Sınırlar

- Veriler cihazlar arasında eşitlenmez; **Sosyal** sekmesinden JSON yedeğiyle taşınır.
- Skor tahtası yalnızca aynı tarayıcıdaki kayıtları gösterir.
- Bildirimler yalnızca uygulama açıkken çalışır.
- Yapay zekâyla zorluk tahmini bu kurulumda çalışmaz; yerel kurallar kullanılır.

---

## 🗺️ Geliştirme Süreci

Adım adım değişiklikler [CHANGELOG.md](CHANGELOG.md) dosyasında. Projenin fikri ve yönü bana ait. Bazı özellik önerileri, kodlama ve testlerde yapay zekâdan (Claude) yardım aldım.

**Sırada ne var?**
- [ ] Tek satırda hızlı görev ekleme
- [ ] Telefonda daha sade düzen
- [ ] Kaydırarak tamamlama ve taşıma
- [ ] Telefona kurulum ve internetsiz çalışma

---

## 🌐 Connect With Me

<a href="https://www.linkedin.com/in/yusuf-berke-yıldırım/"><img src="https://skillicons.dev/icons?i=linkedin" alt="LinkedIn" title="LinkedIn" height="48"></a>

<a href="https://medium.com/@iletisimyusufberkeyildirim"><img src="https://img.shields.io/badge/Medium-12100E?style=for-the-badge&logo=medium&logoColor=white" alt="Medium" title="Medium"></a>
