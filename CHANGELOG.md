# Değişiklik günlüğü

## 2.2 — 10 Aralık 2026

- Görevin süresi dolunca haber veren bildirim kartı eklendi.
- Bir süre ilgilenilmeyince "Görevler ne âlemde?" diye soran hatırlatma eklendi. Sıklığı Profil'den değiştirilebilir.
- Android'de sistem bildirimlerinin çıkmaması düzeltildi.
- Klavye kısayolları eklendi: T bugüne döner, A aramayı açar.

## 2.1 — 10 Aralık 2026
- Uygulama telefonun ana ekranına kurulabiliyor.
- İnternet yokken de açılıyor.
- README'ye canlı uygulama bağlantısı eklendi.
- Dosyalar eksikken boş ekran yerine uyarı gösteriliyor.

## 2.0 — 10 Aralık 2026

### 1. adım: Planlama
- İstediğim görünüm ve işlev geliştirmelerini listeledim.
- Temel kuralı belirledim: eski kayıtlar ve yedekler bozulmadan açılmalı.
- Kod yazılmadan önce taşıma, adımlar ve sıralama için kararları netleştirdim.

### 2. adım: Görünüm
- Dört zemin, hazır renkler ve serbest renk seçimi eklendi.
- Rahat ve kompakt görünüm eklendi.
- Görev kartlarına kategori rengi şeridi ve canlı zamanlayıcı rozeti eklendi.
- İlerleme şeridine görev ayrıntısı ve tamamlanma animasyonu eklendi.
- Telefonlar için alt gezinme çubuğu eklendi.

### 3. adım: Görevler
- Görevlere işaretlenebilir adımlar eklendi. Adımlar görevin yüzdesini günceller.
- Saatsiz görevler sürüklenerek sıralanabiliyor.
- Görevler yarına veya seçilen güne taşınabiliyor. Yarım kalan görevde yalnızca kalan kısım taşınır.
- Hafta içi her gün ve seçilen günlerde tekrarlama eklendi.
- Gün şablonları eklendi.
- Silmenin yanında taşıma, tekrarlama ve şablon uygulama da geri alınabiliyor.

### 4. adım: Çalışma ve takip
- Tam ekran odak modu ve "5 dakika başla" eklendi.
- Günlük zaman çizelgesi eklendi.
- Tüm günlerde arama eklendi; büyük-küçük harf ve ç, ğ, ı, ö, ş, ü farkı gözetmez.
- Özet sekmesine isteğe bağlı ve varsayılan olarak gizli kilo takibi eklendi.

### 5. adım: Ders planlamayı kolaylaştıranlar
- Sınav planlayıcı eklendi.
- Biten konular için 1, 7 ve 30 günlük tekrar önerisi eklendi.
- Günün durumuna göre seçilen motivasyon cümleleri eklendi.
- "Dünden kalanlar" kartı ve gün sonu notu eklendi.
- Gereğinden dolu planlanan günler için uyarı eklendi.

### 6. adım: Düzeltmeler
- Serinin 34 günde takılması düzeltildi.
- Yedek artık yalnızca yakın tarihleri değil, bütün günleri içeriyor.
- Skor tahtasındaki kendi kaydın Sosyal sekmesi açıldığında güncelleniyor.
- Yedekten yüklenen veriler denetleniyor.

### 7. adım: Test ve düzenleme
- Uygulama örnek verilerle Chromium'da, masaüstü ve telefon boyutunda denendi.
- İlk sürümün verisinin yeni sürümde, yeni verinin de ilk sürümde açıldığı doğrulandı.
- Tek HTML dosyası ayrıldı: stiller `css/`, kodlar `js/core/`, `js/features/` ve `js/ui/` klasörlerinde.

## 1.0 — İlk sürüm

- Kategorilere göre günlük görevler ve ağırlıklı ilerleme şeridi
- Kısa dokunarak başlatma, basılı tutarak tamamlama
- Seri, joker ve rozetler
- Pomodoro ve serbest sayaç
- Haftalık özet ve skor tahtası
- Hatırlatıcılar, takvime aktarma (.ics) ve JSON yedeği
