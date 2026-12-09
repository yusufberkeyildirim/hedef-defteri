/* ================= günün cümlesi ================= */
const DAILY_LINES = {
  general:[
    'Planın hazır. Sadece ilk satırdan başla.','Bugün her şeyi bitirmen gerekmiyor, sıradakini bitirmen yeter.',
    'Zor görünen konu, ilk on dakikadan sonra küçülür.','Dünkü sen bu listeyi bugünkü sana güvenerek yazdı.',
    'Yavaş gitmek de gitmektir.','İsteğin gelmesini bekleme, çoğu zaman başladıktan sonra gelir.',
    'Bir konuyu anlamadıysan kötü değilsin, sadece henüz oradasın.','Telefonu uzağa koy, ilk yirmi dakika senin olsun.',
    'Az ama düzenli çalışmak, bir gecelik maratondan güçlüdür.','En çok kaçtığın görev, bitince en çok rahatlatandır.',
    'Bugün attığın tik, sınav sabahı sana güven olarak döner.','Kendini başkasının son sayfasıyla kıyaslama.',
    'Hata yaptığın soru, tam çalışman gereken yeri gösterir.','Masaya oturduysan en zor kısmı geçtin.',
    'Küçük bir adım yaz, küçük bir adım at.','Bugünün işi, yarının hafifliği.',
    'Mola vermek vazgeçmek değildir.','Anlatabildiğin konuyu öğrenmişsindir. Bugün birini kendine anlat.',
    'Mükemmel planı arama, elindeki planla başla.','Bir sayfa da bir sayfadır.',
    'Zamanı bulmazsın, ayırırsın. Bugün yarım saat ayır.','Bitirdiklerine de bak, sadece kalanlara değil.',
    'Önce zor olanı al, gün sonra kendiliğinden kolaylaşır.','Yorgunsan kısa tut, ama masaya uğra.',
    'Alışkanlık, iyi hissetmediğin günlerde de yapılan küçük şeydir.','Takıldığın yere bir not düş ve devam et.',
    'Bugünkü hedefin dünkü senden bir adım ileride olmak.','Dikkatin dağılırsa kızma, geri dön. Asıl çalışma bu dönüşlerdir.',
    'Bir görev seç, diğerlerini şimdilik unut.','Her tekrar, bilgiyi biraz daha senin yapar.',
    'Başlamak için hazır hissetmen gerekmiyor.','Suyunu al, pencereyi aç, ilk göreve dokun.',
    'Planı tutturamadığın gün de bir şey öğretir.','Bugün kendine verdiğin sözü küçük tut ve yerine getir.',
    'Bir saat odak, üç saat dağınık çalışmadan iyidir.','Kolay bir görevle ısın, sonra asıl işe geç.',
    'Öğrenmek bazen yerinde sayıyormuş gibi hissettirir. Saymıyorsun.','Emek hemen görünmez ama birikir.',
    'Bugün yalnızca bugünün sayfası var.','Kafan karışıksa yaz. Kâğıtta her şey daha küçük.',
    'Düzenli gelen on beş dakika, büyük konuları eritir.','Sana iyi gelen tempoyu bul ve onu koru.',
    'Bir konuyu bitirmek, beşini yarım bırakmaktan iyidir.','Kendine bir arkadaşına davrandığın gibi davran.',
    'Güne sahip çıkmak için bir görev yeter.','Soru çözmek, konuyu bildiğini sanmaktan daha dürüsttür.',
    'Bugün ekilen, hemen yarın değil, zamanı gelince çıkar.','Listenin uzunluğu değil, attığın adım önemli.',
    'Geç başladıysan da başladın.','Uykun da planın parçası. Bu akşam ona da yer aç.',
    'Odaklanmak bir kas gibidir, bugün biraz çalıştır.','Bir şeyi ertelemek istediğinde önce beş dakika dene.',
    'Kimse görmese de emeğin sayılır.','Bugünü kurtarmak için günün tamamı gerekmez.',
    'Nerede kaldığını bilmek, yarı yoldur. Defter burada.','İlk denemede olmadıysa yöntemi değiştir, hedefi değil.',
    'Sade bir gün planla, sağlam bir gün yaşa.','Cevabı merak ettiğin an, öğrenmeye başladığın andır.',
    'Bir tik at, devamı onun peşinden gelir.','Bugün iyi bir gün olmak zorunda değil, dürüst bir gün olsun.'
  ],
  empty:[
    'Boş sayfa da bir başlangıç. Tek bir görev yaz, yeter.','Bugün senin için önemli olan tek şey ne? Onu yaz.',
    'Planlamak iki dakika sürer, günün geri kalanını hafifletir.','Aklındakini buraya bırak, kafan boşalsın.',
    'Büyük bir plan gerekmez. Üç küçük satır yeter.','Bugünün sayfası temiz. İlk satır senin.',
    'En kolay göreve bir ad ver ve listeye ekle.','Ne yapacağını bilmek, yapmanın yarısıdır.',
    'Dinlenme günüyse keyfini çıkar. Değilse bir satır yaz.','Yarım saatlik bir iş seç, gerisi sonra.'
  ],
  progress:[
    'Başladın bile. En zor kısım geride kaldı.','İlk tik atıldı. Sıradaki seni bekliyor.',
    'Güzel gidiyor, temponu bozma.','Bir tane daha, sonra kısa bir mola.',
    'Şerit dolmaya başladı. Devam.','Hareket halindesin, durdurmak zor olsun.',
    'Yaptığın kadarı cepte. Şimdi bir sonraki.','Küçük küçük ilerliyorsun, plan tam da bunun için var.',
    'Bugün boş geçmedi bile. Gerisi artı.','Ritmi yakaladın, onu takip et.'
  ],
  half:[
    'Yarısını geçtin. Kalanı artık daha kısa.','Bitiş çizgisi görünüyor.',
    'Bu kadarını yaptıysan kalanını da yaparsın.','Yokuşun tepesini geçtin, artık iniş.',
    'Kalan görevlere bak: ne kadar azaldılar.','Son düzlüktesin, acele etme ama durma.',
    'Günün büyük kısmı tamam. Güzel iş.','Birkaç satır daha, sonra defteri kapatırsın.',
    'Şimdi bırakmak, bitirmekten daha zor gelecek.','Emeğin şeritte görünüyor. Devam et.'
  ],
  done:[
    'Bugünün sayfası doldu. Kapatıp dinlenebilirsin.','Hepsi tamam. Bunu sen yaptın.',
    'Sözünü tuttun. Şimdi keyfine bak.','Bugünün işi bitti, akşam senin.',
    'Eksiksiz bir gün. Aklında kalsın.','Liste bitti, gurur kaldı.',
    'Yarınki sen sana teşekkür edecek.','Bugünlük bu kadar. Güzel çalıştın.',
    'Seri büyüyor, sen de öyle.','Tamamladın. Dinlenmek de planın parçası.'
  ],
  comeback:[
    'Birkaç gün boş kalmış, olur. Defter kaldığın yerden açıldı.','Tekrar hoş geldin. Küçük bir görevle ısınalım.',
    'Ara vermek geri gitmek değildir. Bugün bir satır yaz.','Geri dönmek, hiç bırakmamaktan daha çok cesaret ister.',
    'Kaçan günleri telafi etmen gerekmiyor. Bugünden başla.'
  ],
  late:[
    'Gün bitmeden beş dakikalık bir iş bile sayılır.','Bugün olmadıysa yarına taşı, kendine yüklenme.',
    'Geç oldu. En küçük görevi seç, sonra dinlen.','Her gün dolu geçmez. Yarının ilk adımını yaz ve uyu.',
    'Kalanları yarına taşımak da iyi bir plandır.'
  ]
};
