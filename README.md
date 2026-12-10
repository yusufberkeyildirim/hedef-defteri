# 📒 Hedef Defteri

<a href="https://yusufberkeyildirim.github.io/hedef-defteri/"><img src="https://img.shields.io/badge/Uygulamayı_Aç-2F6B45?style=for-the-badge" alt="Uygulamayı Aç"></a>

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
- **PWA** – Telefona kurulabilme ve internetsiz çalışma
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
- Süre dolunca ve görevler unutulunca çıkan **hatırlatma kartı**
- Klavye kısayolları: **T** bugün, **A** arama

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

Proje, her dosyanın tek bir işi olacak şekilde klasörlere ayrılmıştır:

- 📂 **css/** – Temalar, düğmeler ve telefon düzeni
- 📂 **js/core/** – Verinin saklanması ve hesaplamalar
- 📂 **js/features/** – Zamanlayıcı, arama, sınav planlayıcı gibi özellikler
- 📂 **js/ui/** – Ekranlar, pencereler ve düğme olayları
- 📂 **ekran-goruntuleri/** – README görselleri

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

**Tarayıcıda dene (kurulum gerekmez):** [Uygulamayı aç](https://yusufberkeyildirim.github.io/hedef-defteri/)

**Bilgisayarında çalıştırmak istersen:**
1. Yeşil **Code** düğmesinden **Download ZIP** ile indir. ZIP'e sağ tıklayıp **Tümünü ayıkla** de.
2. Çıkan klasördeki `index.html` dosyasını aç.

**İlk adım:** **＋** ile görev ekle. Yuvarlağa kısa dokununca görev başlar, basılı tutunca tamamlanır.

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
- [x] Telefona kurulum ve internetsiz çalışma

---

## 🌐 Connect With Me

<a href="https://www.linkedin.com/in/yusuf-berke-yıldırım/"><img src="https://skillicons.dev/icons?i=linkedin" alt="LinkedIn" title="LinkedIn" height="48"></a>

<a href="https://medium.com/@iletisimyusufberkeyildirim"><img src="https://img.shields.io/badge/Medium-12100E?style=for-the-badge&logo=medium&logoColor=white" alt="Medium" title="Medium"></a>
