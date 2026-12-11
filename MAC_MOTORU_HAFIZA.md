# Saha Patronu — Maç motoru geliştirme hafızası
Güncel demo kod sürümü: V12.04 (teknik test yapıldı, tarayıcı doğrulaması bekleniyor). Demo: https://dogandelibalta1-del.github.io/saha-patronu-demo/?v=12.04

## Yeni sohbet başlangıcı
Önce bu dosyayı, sonra engine.js, app.js, render.js, index.html ve test-worker.js dosyalarını oku. Git geçmişi ayrıntılı sürüm kaydıdır. Bu belgeyi her değişiklikte güncelle; test sonuçlarını ve doğrulanmamış noktaları ayrı belirt. Kullanıcı onaylamadan ana Saha Patronu deposuna veya canlı oyuna entegrasyon yapma.

## Sabit kararlar
- Bağımsız tarayıcı Canvas demosu, dikey saha, 11'e 11. Delibalta altta, rakip üstte; devrede taraf değiştirme yok. 300 saniye = 90 futbol dakikası.
- Akıcı hareket, gerçekçi kararlar; istatistik uğruna yapay olay üretme veya akışı bozma. Taç ve faul için özellikle geçerli.
- Yorgunluk sadece maç içinde; her yeni maç %100 enerji. Kalıcı kondisyon, moral, sakatlık veya yeni oyuncu özelliği ekleme.
- Ana oyun oyuncu kartlarındaki 16 özellik kullanılacak. Genel güç ve kart nadirliği doğrudan sonuç bonusu olmamalı. Demo şimdilik rating girdisinden +/-7 rastgele özellik üretir (40–99); gerçek kadrolar bağlı değil.

## Mimari
engine.js: simülasyon, hareket, top fiziği, kararlar, duran toplar, taktik, enerji ve istatistik. render.js: Canvas ve gol/kurtarış görselleri. app.js: arayüz, testler, enerji listesi. test-worker.js: paralel headless simülasyon. index.html: kontroller ve cache-busting sürümleri. Test adımı .05 saniye; maç 6000 adım civarı. Testlerde taktikler ve ratingler dönüşümlü saha taraflarına atanır, sonuçlar asıl takıma geri eşlenir. Ana oyun Cloudflare Workers/D1 ayrı sistemdir.

## Oyuncu özellikleri
Saha: pace (hız), shot (şut), pass (pas), dribble (çalımlar), defense (savunma), physical (fizik), position (pozisyon), finishing (bitiricilik).
Kaleci: reflex, position, aerial, oneOnOne, handling, longPass, shortPass, agility. rating(v)=clamp(1+(v-75)/85,.45,1.35). Tüm etkilerin ayrı kontrollü testleri henüz tamamlanmadı.

## Geliştirilen sistemler
Pas seçimi, kısa/orta/uzun pas, pas koridoru ve baskı, topsuz koşular, ara pas, kanat/merkez hücumu, top kontrolü, çalım ve fiziksel top saklama, top kapma, geçişler, savunma çizgisi ve orta saha desteği, şut kalitesi/mesafesi/xG, blok, karşı karşıya, kafa şutu ve hava topu, kaleci açı kapatma/çıkış/kurtarış/sekme/dağıtım, gol animasyonu, kaleci kurtarış animasyonu. Duran toplar: taç, aut, korner, frikik, direkt frikik, penaltı; baraj 9.15 m, penaltı dizilimi, korner hücum/savunma yerleşimi, duran top geçiş animasyonu. Faul şiddeti, sarı, ikinci sarı, kırmızı, sınırlı avantaj (geri çağırma yok). Ofsayt ve ofsayt taktiği ayrı kavramlar; normal ofsayt sıklığı son testlerde çok düşük, incelenecek.
Enerji: hareket, pres, tempo, fizik ve oyun anlayışına bağlı tüketim; devrede +7, alt sınır 35; energyFactor=1-(100-energy)*.0035. Maç listesinde oyuncu enerjisi, testte devre ve maç sonu enerji, %65 altı oyuncu sayısı. Yeni maç reset %100.

## Taktikler
10 formasyon: 4-3-3, 4-4-2, 4-2-3-1, 3-5-2, 3-4-3, 5-3-2, 5-4-1, 4-1-4-1, 4-4-1-1, 4-3-1-2.
Oyun anlayışı -2 çok defansif, -1 defansif, 0 dengeli, 1 ofansif, 2 çok ofansif. Pas -1 kısa/0 karma/1 uzun. Hücum yönü left/right/wings/center/mix. Markaj zone/man. Müdahale -1 temkinli/0 normal/1 sert. Pres, tempo, çizgi 0–100 (varsayılan 50). Ofsayt taktiği 0/1. Amaç her seçimin doğal avantaj/dezavantajı olması; tek baskın taktik olmaması.
V11.58 kodunda defansif alan bloğu ekran derinliği 145/200 üst sınırları, çok ofansif geçiş geri dönüş katsayısı .36. Etki büyüklüğü yeni matrisle doğrulanmalı.

## Test sistemi ve son sonuçlar
100/1000 maç; tek değişken pres/tempo/çizgi 50/90 veya dengeli/çok ofansif; 5 anlayış matrisi 10 eşleşme x100 =1000 maç. Eşit rating ve diğer ayarlar sabit; saha tarafı dengelenir. Devre gol/şut/xG/top kapma/enerji. Pas uzunluk dağılımı, hücum bölgeleri, çizgi, yakın baskı, kartlar, rakip ofsayt. V11.58 ekonomik 1 worker 120ms, dengeli 2 worker 40ms, turbo 4 worker 0ms; her 300 adımda bekleme. Varsayılan dengeli. CPU etkisi cihazda doğrulanmadı.
V11.51 tek değişken: pres 50/90 galibiyet 41/41, enerji 72.58/66.96; tempo 50/90 galibiyet 40/39, enerji 72.54/62.97; çizgi 50/90 galibiyet 35/49, çizgi 31.1/35.7m. V11.52 dengeli/çok ofansif 35/53 galibiyet. V11.53 çok defansif ciddi gol üretim sorunu (.16–.24), V11.55 sonrası düzeldi. V11.57 matris (ilk/beraberlik/ikinci %; gol):
Çok defansif/Defansif 36/19/45;1.77–1.98
Çok defansif/Dengeli 39/24/37;1.91–1.89
Çok defansif/Ofansif 28/21/51;1.62–2.27
Çok defansif/Çok ofansif 27/27/46;1.61–2.07
Defansif/Dengeli 36/15/49;1.74–2.09
Defansif/Ofansif 30/11/59;1.41–2.25
Defansif/Çok ofansif 23/18/59;1.36–2.16
Dengeli/Ofansif 33/23/44;1.70–1.87
Dengeli/Çok ofansif 31/15/54;1.46–1.97
Ofansif/Çok ofansif 36/25/39;1.73–1.87
V11.58 bir teknik maç 2–4, konumlar sonlu; bu denge kanıtı değil.
Önceki hedefler (katı kota değil): gol 2.5–3, şut 22–28, isabet 8–11, kurtarış 6–9, pas isabeti %80–88, pas 250–350, faul 12–18 (sonradan akış için azaltıldı), ofsayt 2–3, korner 7–10, penaltı .20–.35, sarı 2–4, kırmızı .10–.20, beraberlik %20–30, taç 8–12 (akış öncelikli), çalım 10–15. V11.50 faul 11.62, taç 1.49, ofsayt .16, gol 3.02. Farklı taktikli testler doğrudan sürüm kıyası değildir.

## Sürüm geçmişi özeti
11.21 özellik eşleme; .23 xG/hava topu; .24 penaltı dizilimi; .25 kaleci müdahale; .26 savunma geri çekilme; .27 korner dizilimi; .35–36 çalım/duel; .37 kurtarış animasyonu; .38 kaleci zekâsı; .39 frikik/şut; .40 faul/kart/avantaj; .41 topsuz koşu; .42 gol animasyonu; .43 sonrası pas/taç ve taktik geliştirmeleri; .47–49 faul, enerji, ofsayt dengeleme; .50 devre ve tek taktik testleri; .51 hızlandırılmış test; .53–57 anlayış matrisi ve dengeleme; .58 CPU modları ve savunma geçişi. Ara sürümlerin tam ayrıntısı Git commit geçmişinden doğrulanmalı.

## Sıradaki işler
1. V11.58 matris testi ve ekonomik mod CPU kontrolü. Çok ofansif üstünlüğü ve defansif kontra dengesi.
2. Kontra atak özel istatistikleri ve test duraklatma/iptal kontrolü henüz yok.
3. Normal ofsayt, taç, şut/gol dağılımını akışı bozmadan doğrula. Aynı ayarlı eşit güç kontrol testi, farklı güç/özellik testleri, formasyon ve tüm taktiklerin karşılaştırması.
4. Gerçek oyuncu kadrosu, pozisyon uyumu, oyuncu değişikliği, canlı taktik değişikliği, sunucu otoritesi ve ana oyun entegrasyonu ayrı aşamalar; yapılmış kabul etme.
5. Ana oyun entegrasyonu öncesi kullanıcı onayı, staging ve geri dönüş planı.

## Çalışma kuralı
GitHub dosyalarını güncel SHA ile değiştir, JS syntax kontrolü ve headless test yap, index ve worker cache sürümlerini eşleştir, gerçek commit ve test durumunu bildir. Kullanıcıya demo linkini ver. Mobil/CPU/görsel test yapılmadıysa açıkça söyle. Bu kayıt geçmiş sohbet özeti, ekran görüntüleri ve mevcut kaynak koddan derlendi; tüm sohbetlerin kelimesi kelimesine arşivi değildir.

## V11.58 kullanıcı testi — 1000 maç, dengeli CPU modu
Eşleşmeler (ilk/beraberlik/ikinci %, gol):
- Çok defansif/Defansif 28/27/45; 1.79–2.11
- Çok defansif/Dengeli 45/24/31; 1.86–1.54
- Çok defansif/Ofansif 34/27/39; 1.66–1.90
- Çok defansif/Çok ofansif 26/20/54; 1.59–2.40
- Defansif/Dengeli 40/22/38; 1.87–1.69
- Defansif/Ofansif 31/28/41; 1.87–2.13
- Defansif/Çok ofansif 26/20/54; 1.57–2.54
- Dengeli/Ofansif 36/20/44; 1.79–1.89
- Dengeli/Çok ofansif 28/20/52; 1.43–1.99
- Ofansif/Çok ofansif 31/22/47; 1.54–1.98
Ortalama galibiyet sırasıyla %33.25,35.5,33.25,38.75,51.75; beraberlik %23.0; gol 3.714. Çok ofansif üstünlüğü sürüyor. Öneri: top kaybı sonrası açık alan ve kontra şut/gol ölçümü; mekanizma doğrulanmadan yeni katsayı değişikliği yapma. CPU yükü ölçülmedi. Bu kayıt sırasında motor değiştirilmedi.

## V11.59
Kontra ölçümü: açık oyunda sahiplik değişiminden sonraki 6 simülasyon saniyesinde şut ve gol, duran top hariç. Açık yakalanma: top kaybında topun kale tarafında en fazla 4 rakip saha oyuncusu. Matris ve tek test raporuna eklendi. Ofansif bekler daha erken ve ileri bindiriyor; skor bonusu yok. Duran top restart geçiş sayacını temizliyor. Teknik test: {"goals":[2,0],"stats":[{"shots":13,"counterShots":1,"counterGoals":0,"starts":14,"exposed":0},{"shots":11,"counterShots":0,"counterGoals":0,"starts":14,"exposed":0}],"finite":true}. Tam matris ve tarayıcı doğrulaması bekleniyor. Ana oyun değişmedi.

## V11.59 kullanıcı matrisi — 1000 maç
Sırasıyla galibiyet/beraberlik/galibiyet; gol; kontra şut; kontra gol; açık yakalanma:
Çok defansif/Defansif 35/21/44;1.66–1.90;2.60–2.56;.35–.33;.84–.77
Çok defansif/Dengeli 26/29/45;1.58–1.98;2.68–2.46;.43–.38;.86–.94
Çok defansif/Ofansif 34/25/41;1.62–1.86;2.89–3.16;.39–.53;.83–.88
Çok defansif/Çok ofansif 26/17/57;1.45–2.14;2.44–3.18;.37–.46;.92–1.05
Defansif/Dengeli 38/23/39;1.62–1.73;2.61–2.27;.29–.43;.79–.83
Defansif/Ofansif 40/18/42;1.73–1.86;2.67–2.90;.39–.39;.82–.88
Defansif/Çok ofansif 25/21/54;1.38–2.13;2.34–3.60;.28–.47;.93–.88
Dengeli/Ofansif 31/17/52;1.39–1.99;2.30–3.21;.28–.60;1.13–.99
Dengeli/Çok ofansif 28/24/48;1.67–2.09;2.22–3.35;.27–.56;1.13–1.08
Ofansif/Çok ofansif 31/22/47;1.77–2.15;2.77–3.63;.48–.63;1.20–1.27
Galibiyet %30.25/36.75/35.75/41.5/51.5. Kontra ölçümü 6 gerçek saniye=108 futbol saniyesi; geniş tanım, top kazanımı başına oran ve daha kısa pencere ile doğrulanmalı. Açık yakalanma farkı sınırlı. Öneri: top kaybı sonrası geçiş davranışı ve ileri pas seçenekleri incelensin, yapay skor bonusu yok. Motor bu kayıt sırasında değiştirilmedi.

## V11.60
Kontra ölçüm penceresi 3 simülasyon saniyesi (54 futbol saniyesi), matris 100 top kazanımı başına kontra şut oranı ekli. Defansif ileri koşular formasyonun son sırasına göre, daha uzun destek mesafesi ve açık dikine pas tercihi; ofansif orta saha geri dönüş gecikmesi .36 yerine .24. Skor bonusu yok. Teknik test {"goals":[0,1],"stats":[{"shots":8,"counterShots":0,"counterGoals":0,"starts":12},{"shots":17,"counterShots":2,"counterGoals":0,"starts":12}],"finite":true}. Önceki kontra sayıları farklı pencere nedeniyle doğrudan karşılaştırılamaz. Tam matris bekleniyor. Ana oyun değişmedi.

## V11.60 kullanıcı matrisi — 1000 maç
Sırasıyla galibiyet/beraberlik/galibiyet; gol; kontra şut; kontra gol; 100 kazanımda kontra şut; açık yakalanma:
Çok defansif/Defansif 27/19/54;1.55–2.18;1.59–1.40;.21–.24;12.8–10.9;.80–.79
Çok defansif/Dengeli 33/23/44;1.57–1.89;1.42–1.12;.21–.20;11.7–8.9;.80–.82
Çok defansif/Ofansif 29/24/47;1.52–2.03;1.76–1.59;.27–.29;13.4–11.7;.76–.87
Çok defansif/Çok ofansif 41/17/42;1.71–1.83;1.65–1.74;.26–.26;12.7–12.9;.92–1.05
Defansif/Dengeli 41/21/38;1.66–1.70;1.51–1.70;.19–.23;11.4–13.0;.97–1.03
Defansif/Ofansif 39/23/38;1.74–1.76;1.64–1.79;.35–.29;12.5–13.3;.89–.76
Defansif/Çok ofansif 28/19/53;1.62–2.20;1.34–1.50;.21–.28;10.5–11.2;.96–.93
Dengeli/Ofansif 31/37/32;1.69–1.80;1.45–1.59;.27–.23;11.3–12.4;.93–.89
Dengeli/Çok ofansif 27/24/49;1.51–2.15;1.57–1.85;.22–.43;12.1–13.7;.98–1.09
Ofansif/Çok ofansif 36/19/45;1.78–1.85;1.45–1.68;.21–.30;10.8–12.1;1.24–1.05
Galibiyet %32.5/40.5/35/38.25/47.25. Beraberlik %22.6. Çok ofansif üstünlüğü azaldı; çok defansif/çok ofansif 41/42. Öneri: aynı sürümde tekrar matris veya 1000 maç/eşleşme ile doğrulama; dengeli/çok ofansif farkı için şut/xG/topa sahip olma ve geçiş dışı hücum analizi. Kod değiştirilmedi.

## V11.61
Kullanıcı V11.60 tekrar testi istemedi; mevcut 100 maç/eşleşme matrisi yeterli. Ofansif genel ileri yerleşim 10→7, orta saha ekstra bindirme 18→12, ileri pas zihniyet katsayısı .08→.045; ilk orta saha oyuncusu hücumda geride destek sağlar. Dengeli alan markajında savunma hattı topa göre daha kompakt. Kontra ölçümü değişmedi. Teknik test [{"mind":-2,"goals":[1,2],"shots":[11,14],"finite":true},{"mind":0,"goals":[2,2],"shots":[12,9],"finite":true}]. İstatistiksel denge henüz doğrulanmadı. Ana oyun değişmedi.

## V11.61 kullanıcı matrisi — 1000 maç
Galibiyet/beraberlik/galibiyet; gol; kontra şut; kontra gol; 100 kazanımda kontra şut; açık yakalanma:
Çok defansif/Defansif 33/21/46;1.74–1.94;1.56–1.29;.23–.19;12.4–10.2;.73–.80
Çok defansif/Dengeli 28/20/52;1.40–1.87;1.58–1.45;.16–.25;12.8–11.4;.84–.67
Çok defansif/Ofansif 36/19/45;1.80–1.98;1.30–1.79;.21–.38;10.1–13.7;.81–.97
Çok defansif/Çok ofansif 20/24/56;1.42–2.05;1.37–1.75;.26–.20;11.0–12.7;.96–.82
Defansif/Dengeli 43/22/35;1.85–1.71;1.36–1.17;.22–.18;10.7–9.2;.91–.77
Defansif/Ofansif 24/22/54;1.35–2.05;1.62–1.53;.24–.26;12.3–11.1;.91–.99
Defansif/Çok ofansif 37/16/47;1.57–1.88;1.63–1.38;.29–.23;12.3–10.2;.91–1.09
Dengeli/Ofansif 44/21/35;1.65–1.55;1.33–1.34;.20–.13;10.5–10.9;.66–.79
Dengeli/Çok ofansif 30/23/47;1.35–1.73;1.19–1.49;.10–.24;9.4–11.5;1.02–.81
Ofansif/Çok ofansif 37/23/40;1.66–1.71;1.55–1.65;.25–.36;11.4–12.3;.97–1.01
Galibiyet %29.25/37.5/40.25/42.75/47.5. Beraberlik %21.1. Ortalama gol 3.521. Öneri: çok defansif yerleşimde çıkış pası ve hücum desteği; matris raporuna normal hücum şut/xG ekle. Kullanıcı aynı sürüm tekrar testi istemiyor. Kod değiştirilmedi.

## V11.62
Çok defansif takımın açık oyununda orta saha destek konumları topa ve formasyon sırasına göre, forvet ileri çıkışı rakip çizgisine göre, açık dikine pas seçimi iyileştirildi. Ofansif katsayılar değişmedi. Matrise normal hücum şut/xG eklendi (kontra ve setPiece hariç; duran top sonrası devam eden açık oyun dahil). Teknik test [{"mind":-2,"goals":[0,6],"stats":[{"shots":8,"openShots":8,"openXg":0.7205396925451538,"xg":0.7205396925451538,"counterShots":0},{"shots":19,"openShots":19,"openXg":2.899592362786569,"xg":2.899592362786569,"counterShots":0}],"finite":true},{"mind":0,"goals":[2,1],"stats":[{"shots":20,"openShots":15,"openXg":1.521090830323447,"xg":2.4527699116595634,"counterShots":5},{"shots":10,"openShots":10,"openXg":1.044590117731119,"xg":1.044590117731119,"counterShots":0}],"finite":true}]. Tam matris ve tarayıcı raporu doğrulaması bekleniyor. Ana oyun değişmedi.

## V11.62.1
Kullanıcı isteğiyle matris varsayılanı 50 maç/eşleşme (10 eşleşme, toplam 500 maç). 100 ve 1000 seçenekleri korunuyor. Motor ve simülasyon adımı değişmedi. JS syntax kontrolü başarılı; tarayıcı testi bekleniyor. Demo ?v=11.62.1.

## V11.62.1 kullanıcı matrisi — 500 maç
Galibiyet/beraberlik/galibiyet; gol; normal şut; normal xG; kontra şut; kontra gol; 100 kazanımda kontra şut; açık yakalanma:
Çok defansif/Defansif 44/16/40;1.98–1.92;12.16–11.80;1.58–1.54;1.60–1.32;.24–.34;13.2–10.8;.74–.74
Çok defansif/Dengeli 28/28/44;1.60–1.82;11.12–11.88;1.38–1.45;1.28–1.16;.22–.30;10.7–9.1;.62–.84
Çok defansif/Ofansif 30/20/50;1.40–1.82;9.88–13.20;1.15–1.75;1.50–2.04;.14–.36;11.4–14.4;.90–.80
Çok defansif/Çok ofansif 30/6/64;1.36–1.92;10.64–12.80;1.24–1.66;1.18–1.72;.22–.30;9.0–12.2;.84–.78
Defansif/Dengeli 26/30/44;1.36–1.76;11.38–11.76;1.30–1.58;1.56–1.10;.16–.10;12.6–8.8;.72–.86
Defansif/Ofansif 24/28/48;1.64–1.98;11.12–12.74;1.31–1.60;1.12–1.20;.16–.22;9.2–9.7;.72–.70
Defansif/Çok ofansif 22/34/44;1.48–1.82;10.56–12.30;1.20–1.58;1.14–1.44;.10–.18;8.5–10.2;.96–1.16
Dengeli/Ofansif 38/28/34;2.06–1.80;11.22–11.50;1.31–1.30;1.34–1.10;.24–.16;11.1–9.1;.92–1.20
Dengeli/Çok ofansif 32/28/40;1.38–1.48;10.88–11.28;1.15–1.26;1.38–1.32;.24–.18;10.8–10.5;.90–1.10
Ofansif/Çok ofansif 36/22/42;1.56–1.68;10.24–11.58;1.18–1.37;1.30–1.76;.26–.34;9.5–13.2;.92–.86
Galibiyet 33/28/39.5/42/47.5; 50 maç/eşleşme nedeniyle belirsizlik yüksek. Defansif takımların normal hücum üretimi düşük; sonraki adım pas bağlantıları ve şut seçimi, ardından diğer taktik testleri. Kod değişmedi.

## V11.63
Kullanıcı kararı: defansif takımları hücum bonusuyla değil az gol yeme avantajıyla dengele. Alan markajında kendi kaleye yakın bölgede pres yapmayan en yakın stoper/bek şut koridorunu kapatır, diğer savunmacılar kompakt kademe, ilk orta saha geriden pas kanalını kapatır. Kaleci/şut/sonuç katsayıları değişmedi. Matrise hücum eden takımın engellenen şutları ve karşı karşıya sayısı eklendi. 50 maç/eşleşme varsayılanı korunuyor. Teknik test [{"mind":-2,"goals":[1,1],"shots":[10,12],"blocked":[2,4],"finite":true},{"mind":-1,"goals":[2,1],"shots":[14,11],"blocked":[2,1],"finite":true}]. Denge ve tarayıcı raporu henüz doğrulanmadı. Ana oyun değişmedi.

## V11.63 kullanıcı matrisi — 500 maç
Galibiyet/beraberlik/galibiyet; gol; normal şut; normal xG; hücum eden takımın engellenen şutu; karşı karşıya; kontra şut; kontra gol; 100 kazanımda kontra şut; açık yakalanma:
Çok defansif/Defansif 24/32/44;1.36–1.84;10.92–12.10;1.38–1.64;2.94–3.36;1.30–1.64;1.48–1.78;.16–.20;11.9–13.7;.96–.86
Çok defansif/Dengeli 32/28/40;1.56–1.56;11.38–12.04;1.43–1.50;2.60–3.00;1.94–1.58;1.48–1.34;.18–.14;11.8–11.0;.86–.90
Çok defansif/Ofansif 24/24/52;1.58–2.06;10.94–12.76;1.31–1.59;2.24–3.46;2.08–1.36;1.14–1.30;.22–.16;9.3–9.9;.66–.68
Çok defansif/Çok ofansif 32/40/28;1.54–1.76;10.96–13.08;1.24–1.67;1.94–3.10;2.02–1.60;1.38–1.62;.26–.20;10.6–12.3;.66–.98
Defansif/Dengeli 32/26/42;1.58–1.74;11.16–11.56;1.35–1.41;2.24–2.64;1.64–1.38;1.06–1.32;.22–.22;8.5–10.3;.70–.60
Defansif/Ofansif 30/32/38;1.60–1.78;11.12–12.16;1.29–1.41;2.26–2.84;1.62–1.52;1.46–1.50;.38–.20;12.0–12.5;.72–.68
Defansif/Çok ofansif 30/16/54;1.46–1.96;10.72–12.82;1.20–1.55;1.88–2.88;1.84–1.62;1.52–1.36;.18–.28;12.0–9.9;.62–.76
Dengeli/Ofansif 26/16/58;1.26–1.78;10.98–11.64;1.22–1.30;2.12–2.68;1.50–1.36;1.44–1.28;.12–.24;11.2–10.3;.68–1.22
Dengeli/Çok ofansif 40/22/38;1.42–1.48;11.02–11.78;1.10–1.49;2.26–2.76;1.44–1.72;1.22–1.50;.10–.22;9.7–11.6;.84–.70
Ofansif/Çok ofansif 34/28/38;1.60–1.56;10.94–11.06;1.18–1.23;2.50–2.48;1.58–1.42;1.48–1.14;.28–.12;10.9–8.3;.68–1.08
Galibiyet %28/34/37/45.5/39.5. Öneri: pres yapan oyuncuların savunma hattını terk etmesi ve kademe kontrolü; xG farkı sürüyor. 50 maç/eşleşme belirsizliği yüksek. Kod değişmedi.

## V11.64
Defansif alan markajında kendi kaleye yakın açık oyunda pres seçimi formasyona göre; uzaktaki savunmacının pres önceliği azaltıldı, aynı anda en fazla bir savunma hattı oyuncusu prese seçiliyor. Komşu savunmacı ve ilk orta saha boşalan bölgeye kademe desteği veriyor. Şut/kaleci katsayıları değişmedi. Teknik test [{"mind":-2,"goals":[5,1],"shots":[16,14],"finite":true},{"mind":-1,"goals":[3,2],"shots":[15,12],"finite":true}]. 50 maç/eşleşme testiyle doğrulanacak; ardından diğer taktiklere geçilecek. Ana oyun değişmedi. Demo ?v=11.64.

## V11.64 kullanıcı matrisi — 500 maç
Galibiyet/beraberlik/galibiyet; gol; normal şut; normal xG; engellenen hücum şutu; karşı karşıya; kontra şut; kontra gol; 100 kazanımda kontra şut; açık yakalanma:
Çok defansif/Defansif 36/22/42;1.74–1.90;11.70–12.06;1.48–1.65;2.78–2.76;1.22–1.42;1.14–1.30;.18–.22;9.4–10.3;.76–.66
Çok defansif/Dengeli 32/30/38;1.88–1.90;11.26–12.52;1.35–1.50;2.66–2.58;1.48–1.16;1.26–1.14;.22–.16;10.6–9.3;.66–.80
Çok defansif/Ofansif 38/16/46;1.86–1.92;10.54–12.76;1.40–1.61;2.12–3.34;2.06–1.46;1.26–1.44;.20–.32;10.2–11.4;.90–.62
Çok defansif/Çok ofansif 28/30/42;1.62–1.76;10.12–12.76;1.15–1.59;1.94–3.02;1.80–1.32;1.44–1.62;.32–.28;11.4–11.8;.82–.94
Defansif/Dengeli 40/14/46;1.42–1.52;10.76–12.10;1.30–1.39;2.34–2.76;1.66–1.34;1.74–1.46;.28–.16;13.6–11.0;.92–.90
Defansif/Ofansif 36/20/44;1.96–2.14;10.98–12.70;1.42–1.56;2.34–3.02;2.06–1.18;1.30–1.30;.28–.26;10.8–10.4;.88–.80
Defansif/Çok ofansif 28/24/48;1.66–1.80;10.62–12.82;1.13–1.60;2.38–2.70;1.84–1.62;1.60–1.50;.24–.18;12.8–10.9;1.00–1.02
Dengeli/Ofansif 30/22/48;1.60–2.08;10.34–11.86;1.11–1.40;1.94–2.68;1.50–1.54;1.54–1.58;.16–.30;12.5–12.3;.78–.96
Dengeli/Çok ofansif 34/28/38;1.60–1.60;10.82–11.48;1.20–1.29;2.00–2.86;1.48–1.54;1.14–1.72;.22–.30;8.9–13.0;1.08–.86
Ofansif/Çok ofansif 34/36/30;1.70–1.72;10.56–11.82;1.08–1.46;2.36–2.54;1.54–1.86;1.48–1.48;.30–.20;11.3–10.8;1.04–.90
Galibiyet 33.5/36.5/37/43/39.5; gol 3.538000000000001; beraberlik 24.2. Denge farkı azaldı, az gol yeme hedefi henüz doğrulanmadı. Kullanıcı tekrar aynı test istemiyor. Sonraki aşama pas stilleri, hücum yönü, markaj ve diğer taktiklerin kontrollü testi. Kod değiştirilmedi.

## V11.65
Oyun anlayışı sabit bırakıldı; pas stili aşaması. Pas mesafesi tercih katsayısı .32→.46, uzun pas aday mesafesi 310; kısa pas orta saha yakın destek, uzun pas forvetleri rakip çizgisine göre ileri konumlanır. Tek taktik testi 50 maç, kısa/karma, karma/uzun, kısa/uzun seçenekleri; varsayılan kısa/uzun. Teknik test [{"mode":-1,"goals":[1,2],"passes":115,"short":63,"long":13,"finite":true},{"mode":0,"goals":[0,2],"passes":109,"short":34,"long":25,"finite":true},{"mode":1,"goals":[2,2],"passes":98,"short":7,"long":63,"finite":true}]. 50 maçlık karşılaştırma ve tarayıcı doğrulaması bekleniyor. Ana oyun değişmedi. Demo ?v=11.65.

## V11.65 kullanıcı testi — 50 maç kısa/uzun pas
Galibiyet 38/32/30; gol 1.12/1.02; şut 9.90/8.58; topa sahip olma 39.1/60.9%; pas isabeti 87.2/91.4%; hava topu 5.98/10.60; xG 1.21/1.02; pas 100.28/113.04; kısa/orta/uzun dağılım 53.3/35.6/11.1 ve 6.2/25.5/68.2%; enerji 72.43/73.53. Ortalama gol 2.14, ofsayt .02. Pas stilleri ayrışıyor; uzun pas isabeti ve topa sahip olma ölçümü incelenmeli, kısa destek iyileştirilebilir. 50 maç örneklemi sınırlı. Motor değişmedi.

## V11.66
Kısa pas için iki yakın orta saha üçgen desteği, uzun hava toplarında en yakın rakip savunmacının iniş noktasına hareketi, mesafe ve baskıya bağlı pas hatası. Hava topu fiziksel/pozisyon/savunma ağırlıkları zaten mevcut, korundu. Topa sahip olma artık yalnız kontrollü açık oyun süresi; uçuş ve sahipsiz top hariç, önceki oranlarla doğrudan karşılaştırılamaz. Normal xG sınıflandırmasında duran top bilgisinin silinmeden önce saklanması düzeltildi. Teknik test [{"goals":[2,0],"stats":[{"passes":165,"complete":120,"pos":82.04999999999748,"short":96,"long":12},{"passes":80,"complete":37,"pos":35.00000000000015,"short":13,"long":39}],"finite":true},{"goals":[0,0],"stats":[{"passes":59,"complete":21,"pos":27.70000000000026,"short":7,"long":40},{"passes":170,"complete":124,"pos":75.04999999999788,"short":86,"long":20}],"finite":true}]. 50 maç kısa/uzun testi bekleniyor. Ana oyun değişmedi. Demo ?v=11.66.

## V11.66 kullanıcı testi — 50 maç kısa/uzun
Galibiyet 72/24/4; gol 1.46/.10; şut 12.94/.34; pas isabeti 73.1/47.1%; kontrollü top 66.2/33.8%; xG 1.70/.03; pas 159.34/77.74; kısa/orta/uzun 54.8/33.5/11.6 ve 10.1/29.7/60.1; hava topu 5.60/8.18; ortalama gol 1.56. V11.66 aşırı düzeltme; iniş noktasına savunmacı hareketi ve mesafe/baskı hatası ayrı incelenmeli, kısa destek daha ölçülü olmalı. Kontrollü top ölçümü korunsun. Kod henüz değişmedi.

## V11.67
Uzun pas ek mesafe hatası .09→.025, baskı .045→.018; rakip iniş noktası takibi kalan uçuş süresi, hız ve enerjiyle sınırlı; uzun pas orta saha ikinci top desteği; kısa üçgen ağırlığı .60→.35 ve mesafe artırıldı. Kontrollü top ölçümü korundu. Teknik test [{"goals":[1,0],"stats":[{"passes":132,"complete":108,"shots":16,"pos":65.34999999999843},{"passes":89,"complete":68,"shots":2,"pos":39.69999999999988}],"finite":true},{"goals":[0,2],"stats":[{"passes":101,"complete":74,"shots":2,"pos":47.69999999999943},{"passes":131,"complete":104,"shots":14,"pos":61.84999999999862}],"finite":true}]. 50 maç doğrulaması bekleniyor. Ana oyun değişmedi. Demo ?v=11.67.

## V11.67 kullanıcı testi — 50 maç kısa/uzun
Galibiyet 70/26/4; gol 1.74/.28; şut 12.36/2.74; pas isabeti 82.4/76.3%; kontrollü top 59.6/40.4%; hava topu 8.54/13.54; xG 1.55/.27; pas 131.18/95.42; kısa/orta/uzun 54.3/34.1/11.6 ve 8.4/27.5/64.1; enerji 69.39/71.58. Ortalama gol 2.02. Pas isabeti toparlandı fakat uzun pas hücum üretimi yetersiz. Sonraki adım: uzun pas tercihinin ileri bölgede koşula bağlanması, kazanılan hava topu sonrası destek ve şut kararı incelensin; pas hata katsayıları korunsun. Motor değiştirilmedi.

## V11.68
Uzun pas tercihi kale mesafesine ve ileri ilerlemeye bağlı; geriye uzun pas cezalandırılır, son bölgede kısa bağlantı ve uygun şut önceliği, orta saha yakın desteği. Pas hata katsayıları korunuyor. Teknik test [{"goals":[1,1],"stats":[{"passes":163,"complete":134,"shots":10,"long":18},{"passes":74,"complete":57,"shots":12,"long":24}],"finite":true},{"goals":[0,2],"stats":[{"passes":86,"complete":63,"shots":5,"long":41},{"passes":145,"complete":119,"shots":13,"long":23}],"finite":true}]. 50 maç doğrulaması bekleniyor. Ana oyun değişmedi. Demo ?v=11.68.

## V11.68 kullanıcı testi — 50 maç kısa/uzun
Galibiyet 52/24/24; gol 1.28/.74; şut 11.18/6.42; pas isabeti 84.7/76.8%; kontrollü top 60.2/39.8%; hava topu 7.60/9.96; xG 1.32/.68; pas 140.04/90.82; kısa/orta/uzun 54.9/33.8/11.2 ve 20.9/43.1/35.9. Ortalama gol 2.02. Uzun pas hücum üretimi toparlandı, galibiyet farkı sürüyor. Öneri: mevcut pas stillerini geçici olarak sabitle, hücum yönü testlerine geç; daha sonra farklı kadro ve formasyonlarla tekrar değerlendir. Motor kodu değişmedi.

## V11.69
Hücum yönü: tercih edilen kanatta hücumcu ve bek desteği, iki kanatta genişlik, merkezde orta saha/forvet yakınlaşması; pas yönü tercihi açık koridor ve kale mesafesine göre. Pas stili katsayıları korundu. Tek taktik 50 maç seçenekleri sol/sağ, kanatlar/merkez, karma/kanatlar. Teknik test [{"pair":["left","right"],"goals":[1,1],"stats":[{"left":32.50000000000029,"center":36.95000000000004,"right":4.899999999999991,"crosses":6,"shots":13},{"left":7.599999999999981,"center":31.95000000000032,"right":28.900000000000276,"crosses":9,"shots":11}],"finite":true},{"pair":["wings","center"],"goals":[1,0],"stats":[{"left":21.45000000000017,"center":27.450000000000255,"right":20.15000000000015,"crosses":9,"shots":3},{"left":15.400000000000084,"center":39.49999999999989,"right":14.750000000000075,"crosses":5,"shots":12}],"finite":true}]. Tarayıcı 50 maç doğrulaması bekleniyor. Ana oyun değişmedi.

## V11.69 kullanıcı testi — 50 maç sol/sağ
Galibiyet 32/30/38; gol .96/1.14; şut 9.08/10.18; kontrollü top 50.6/49.4%; pas isabeti 80.2/81.1%; rakip yarı saha sol/merkez/sağ 46.9/43.8/9.3 ve 9.6/45.1/45.3%; enerji 71.26/71.42. Ortalama gol 2.10, orta 12.40. Sol/sağ ayrışması başarılı, şimdilik katsayılar korunsun. Sonraki test kanatlar/merkez 50 maç. Motor değişmedi.

## V11.69 kullanıcı testi — 50 maç kanatlar/merkez
Galibiyet 14/28/58; gol .60/1.70; şut 5.76/12.34; kontrollü top 54.7/45.3%; pas isabeti 81.8/84.5%; xG .65/1.59; bölge sol/merkez/sağ 33/33.5/33.6 ve 20/59.7/20.4; enerji 72.13/71.78. Ortalama gol 2.30, toplam orta 12.64 (takım bazında orta ölçümü eklenmeli). V11.70 önerisi: kanat hücumunda ceza sahasına koşular, geriye çıkarılan paslar, bindirme ve orta hedefi seçimi; sol/sağ dengesi korunsun. Motor değişmedi.

## V11.70
Kanatlar taktiğinde son bölgede geniş pas tercihi azalır, forvetler ceza sahasına ve arka direğe koşar, merkez orta saha ve bek desteği, orta hedefi ve geriye pas seçimi iyileştirildi. Takım bazında orta raporu eklendi. Sol/sağ ve merkez katsayıları korundu. Teknik test [{"goals":[1,0],"stats":[{"shots":7,"crosses":10,"xg":0.6654132227848137},{"shots":8,"crosses":6,"xg":1.2051507675574116}],"finite":true},{"goals":[3,0],"stats":[{"shots":14,"crosses":4,"xg":1.166676828833649},{"shots":8,"crosses":7,"xg":1.496678560561966}],"finite":true}]. 50 maç kanatlar/merkez doğrulaması bekleniyor. Ana oyun değişmedi.

## V11.70 kullanıcı testi — 50 maç kanatlar/merkez
Galibiyet 10/22/68; gol .66/1.52; şut 5.96/12.54; xG .69/1.55; top 53.5/46.5%; orta 7.28/5.66; kontra şut .88/2.44; açık yakalanma 1.36/.72. V11.70 yetersiz. Sonraki öneri: son bölgede içeri pas tercihindeki genişlik bonusunu azalt, orta sonrası ikinci top desteği, bek bindirmelerinde geride güvence, açık oyun orta başarı ve şut dönüşümü ölçümü. Henüz motor değişmedi.

## V11.71
Kanatlar: son bölgede içeri pas, açık koridorda yerden pas, ters bek geride güvence, merkez ikinci top desteği. Açık oyun orta, hava topu ulaşan orta ve direkt kafa şutu sayaçları; dolaylı şut dönüşümü henüz ölçülmüyor. Teknik test [{"goals":[2,2],"stats":[{"shots":6,"crosses":6,"complete":2,"headers":1},{"shots":12,"crosses":3,"complete":1,"headers":0}],"finite":true},{"goals":[3,1],"stats":[{"shots":14,"crosses":7,"complete":3,"headers":1},{"shots":11,"crosses":5,"complete":2,"headers":0}],"finite":true}]. 50 maç doğrulaması bekleniyor. Ana oyun değişmedi.

## V11.71 kullanıcı testi — 50 maç kanatlar/merkez
Galibiyet 24/20/56; gol .94/1.70; şut 6.72/12.90; xG .82/1.63; top 52.1/47.9%; açık oyun orta 3.98/3.28, ulaşan 1.66/1.86, direkt kafa .40/.40; kontra şut .92/2.40; açık yakalanma 1.20/.88. İyileşme var, denge yetersiz. Öneri V11.72: orta hedefinin koşu ve varış zamanını hesaba katmak, yerden içeri pas, top kaybında merkez güvenliği; yapay gol bonusu yok. Motor değişmedi.

## V11.72
Kanatlar: orta hedefi hız ve tahmini uçuş süresine göre önden hesaplanır; hedef ceza sahasına yaklaşmadan özel orta kararı verilmez; uygun yerden pas havalandırılmaz; geçişte merkez orta saha güvenliği ve açık koridorda hızlı kanat tercihleri. Teknik test [{"goals":[1,0],"stats":[{"shots":8,"crosses":3,"complete":2,"headers":2},{"shots":10,"crosses":6,"complete":2,"headers":0}],"finite":true},{"goals":[2,1],"stats":[{"shots":11,"crosses":1,"complete":1,"headers":1},{"shots":7,"crosses":0,"complete":0,"headers":0}],"finite":true}]. 50 maç doğrulaması bekleniyor. Ana oyun değişmedi.

## V11.72 kullanıcı testi — 50 maç kanatlar/merkez
Galibiyet 14/24/62; gol .76/1.48; şut 6.96/11.98; xG .92/1.40; açık oyun orta 2.26/3.62, ulaşan .80/1.74; kontra şut 1.26/2.40; açık yakalanma 1.30/.90. Orta zamanlaması fazla kısıtlayıcı olabilir. Sonraki adım: topsuz koşular, ceza sahası doluluğu, orta hedefi ve merkez güvenliği kodunu incele; testte taraf etkisini kontrol et. Henüz motor değişmedi.

## V11.73
Kanat koşuları erken başlar, ön/arka direk hedefleri ayrı, bir orta saha destek diğerleri güvence, pas uçuşunda hedef oyuncu korunur. Orta hedef mesafesi 145'e döndü. Worker ve app zaten i%2 ile taraf değiştirip sonuçları geri eşliyor. Teknik test [{"goals":[1,3],"stats":[{"shots":8,"crosses":0,"complete":0},{"shots":14,"crosses":6,"complete":4}],"finite":true},{"goals":[2,2],"stats":[{"shots":15,"crosses":1,"complete":0},{"shots":8,"crosses":4,"complete":1}],"finite":true}]. Ana oyun değişmedi.

## V11.73 kullanıcı testi — 50 maç kanatlar/merkez
Galibiyet 20/36/44; gol .90/1.26; şut 7.86/11.46; xG .91/1.42; açık oyun orta 2.90/3.72, ulaşan 1.40/1.78; açık yakalanma 1.00/1.16; kontra şut 1.14/1.94. V11.73 korunması önerildi; sonraki inceleme kanattan içe kat etme, ceza sahasına giriş ve yerden pas sonrası şut üretimi. 50 maç belirsizliği var. Motor değişmedi.

## V11.74
Kanat oyuncusu açık koridor ve boşluk varsa içe kat eder; hız/çalım özellikleriyle taşıma kararı, bire birde güvenli iç yön tercihi. Mevcut şut ve pas kararları korunur. Teknik test [{"goals":[1,1],"shots":[13,10],"finite":true},{"goals":[0,3],"shots":[9,8],"finite":true}]. Ana oyun değişmedi.

## V11.74 kullanıcı testi — 50 maç kanatlar/merkez
Galibiyet 32/28/40; gol .94/1.22; şut 7.98/11.08; xG .92/1.33; açık oyun orta 3.08/3.40, ulaşan 1.56/1.58; açık yakalanma .74/1.02. Hücum yönü ayarlarını şimdilik koruma önerisi; sonraki test alan/adam markajı. 50 maç kesin denge kanıtı değildir. Motor değiştirilmedi.

## V11.75
Alan / Adam markajı 50 maç tek değişken testi eklendi (mark zone/man). Motor davranışı değiştirilmedi; önce mevcut markaj dengesi ölçülecek. Ana oyun değişmedi.

## V11.76
V11.75 50 maç alan/adam: galibiyet 16/26/58, gol .58/1.50, çizgi 27.8/47.5m. Adam markajı yakın bölgeyle sınırlandı, savunmacı takip ağırlığı azaltıldı, kale tarafında duruş, alan savunmasına örtü ve takip eforuna enerji maliyeti eklendi. Sözdizimi kontrolü başarılı; 50 maç testi bekleniyor. Ana oyun değişmedi.

## V11.76 kullanıcı testi — 50 maç alan/adam
Galibiyet 28/24/48, gol .88/1.18, şut 7.66/10.44, çizgi 31.3/33.2m, kontra şut .96/2.26, açık yakalanma 1.24/.66, enerji 72.07/70.16. Çizgi farkı büyük ölçüde düzeldi. Sonraki öneri alan markajında geçiş örtüsü ve pas kanalı kontrolü; skor müdahalesi yok. 50 maç kesin denge kanıtı değil. Motor değiştirilmedi.

## V11.77
Alan markajına pres yapan savunmacının boşluğunu örtme, yakın orta saha ile pas kanalı ekranı ve geçişte sınırlı geri çekilme eklendi. Adam markajı ve skor hesapları değişmedi. Sözdizimi kontrolü başarılı, 50 maç testi bekleniyor. Ana oyun değişmedi.

## V11.78–11.79 sonuç ve karar
Alan/adam 50 maç: galibiyet 30/34/36, gol .78/.96, enerji 71.46/69.31. Markaj geçici olarak sabitlendi. V11.79 temkinli/sert 50 maç: galibiyet 34/24/42, gol 1.16/1.16, top kapma 2.12/2.86, faul 3.22/7.58, sarı .56/1.62, kırmızı 0/.18; müdahale ayarları korunacak.
## V11.80
Pres seçimi formasyona, uzaklığa, enerjiye ve pres yüküne bağlı. Düşük pres uzaktan kovalamayı sınırlar; yüksek pres ikinci/üçüncü oyuncu pas kanallarını kapatır, yüksek efor enerji maliyetini artırır ve yoruldukça pres hızı azalır. Skor ve müdahale sertliği katsayıları değişmedi. Pres 50/90 seçili, 50 maç. Teknik test [{"flip":0,"goals":[4,2],"stats":[{"tackles":3,"energy":71.21776723620451,"exposed":0,"shots":9},{"tackles":3,"energy":63.341955099909306,"exposed":0,"shots":11}],"finite":true},{"flip":1,"goals":[1,3],"stats":[{"tackles":6,"energy":62.85533563869766,"exposed":0,"shots":10},{"tackles":4,"energy":71.54035049431975,"exposed":2,"shots":7}],"finite":true}]. Tarayıcı testi ve taktik dengesi bekleniyor. Ana oyun değişmedi.

## V11.80 kullanıcı testi — 50 maç pres 50/90
Galibiyet 40/32/28; gol 1.30/1.16; şut 8.18/9.86; xG 1.01/1.10; top 51.5/48.5%; top kapma 2.72/3.10; yakın baskı 32.9/31.4%; kontra şut 1.08/2.08; açık yakalanma 1.22/.92; faul 5.36/6.82; sarı .96/1.34; kırmızı 0/.06; devre enerji 82/77.4, maç sonu 72.06/63.57; %65 altı oyuncu .32/5.74. İkinci yarı yüksek pres şut 5.52→4.34. Enerji ve top kazanma farkı mevcut; yakın baskı ve açık yakalanma beklentisi doğrulanmadı. 50 maç ve tek ayar çiftiyle kesin denge söylenemez. Öneri presi geçici sabitle, tempo 50/90 testine geç; ileride kombinasyon testlerinde tekrar değerlendir. Motor kodu değiştirilmedi.

## V11.81
Tempo: mevcut karar süresi ve enerji tüketimi korundu. Açık oyunda kaleci dışı paslarda tempo ve baskıya bağlı küçük isabet riski, kısa yerden paslarda top hızı, açık koridorlarda ileri pas tercihi ve orta saha desteği tempoya bağlandı. Normal 50 referans katsayıları değişmedi; duran top/şut, pres ve müdahale katsayıları korunuyor. Tempo 50/90 seçili, 50 maç. Teknik test [{"flip":0,"goals":[0,2],"stats":[{"passes":122,"complete":94,"energy":69.2116127529204,"shots":9},{"passes":137,"complete":114,"energy":61.52043244239608,"shots":9}],"finite":true},{"flip":1,"goals":[0,0],"stats":[{"passes":128,"complete":108,"energy":60.61735336257833,"shots":8},{"passes":134,"complete":116,"energy":70.44403745272696,"shots":7}],"finite":true}]. Tarayıcı ve denge testi bekleniyor. Ana oyun değişmedi.

## V11.81 kullanıcı testi — tempo 50/90, 50 maç
Galibiyet 44/24/32; gol 1.12/1.02; şut 9.32/9.88; pas 121.12/133.18; isabet 82.7/83.9%; xG 1.04/.97; top kapma 1.60/2.32; kontra şut 1.06/1.70; faul 4.22/6.06; enerji 70.89/61.24%; %65 altı oyuncu .66/7.76. Devre enerji 81.4/76.3. Tempo farkı mevcut; pas hata artışı doğrulanmadı, yüksek tempo enerji maliyeti sert. Geçici sabitleme önerisi, sonraki aşama defans çizgisi 50/90. Motor kodu değiştirilmedi.

## V11.82
Defans çizgisi: mevcut çizgi etkisine ek olarak açık oyunda topsuz savunma hattı ve yakın orta saha desteği çizgi ayarına bağlandı; kaleye yakın rakipte ileri çıkma azaltıldı. 50 referans değişmedi. Duran toplar ve presçiler hariç. Teknik test: [{"flip":0,"goals":[1,2],"stats":[{"shots":7,"oneOnOne":1},{"shots":14,"oneOnOne":1}],"finite":true},{"flip":1,"goals":[3,1],"stats":[{"shots":14,"oneOnOne":2},{"shots":4,"oneOnOne":0}],"finite":true}]. 50/90 çizgi testi seçili, kullanıcı testi bekleniyor. Ana oyun değişmedi.

## V11.83
Yüksek rakip çizgisine karşı forvetlerin ofsayt sınırına yaklaşması, hız ve boş alana göre ara pas tercihi geliştirildi. Skor müdahalesi yok. Teknik test: [{"flip":0,"goals":[3,5],"shots":[12,11],"finite":true},{"flip":1,"goals":[1,0],"shots":[8,8],"finite":true}]. 50 maç çizgi testi bekleniyor.

## V11.88.1
V11.88 ofsayt koordinasyonu sonrası 50/90 çizgi testi (ofsayt her iki tarafta kapalı): galibiyet 12/18/70, gol .48/1.58, şut 5.82/11.92. Yüksek çizgi üstünlüğü çözülmedi. Eksik ofsayt kapalı/açık tek değişken testi menüye eklendi ve varsayılan seçildi; 50 maç, offside 0/1. Motor davranışı değişmedi. Ana oyun değişmedi.

## V11.88.1 kullanıcı testi — ofsayt kapalı/açık, 50 maç
Galibiyet 34/26/40; gol .92/.94; şut 9.54/8.38; rakibi ofsayta düşürme .12/.02 (6/1 olay); açık yakalanma .78/.92; çizgi 32.8/32.4m; enerji 71.82/71.87. Tuzak etkinliği doğrulanmadı, galibiyet dengesi tek başına yeterli değil. Sonraki öneri koordineli zamanlama, pas anındaki gerçek konum ve tuzak denemesi/başarı ölçümü; yapay ofsayt yok. Motor değiştirilmedi.

## V11.89
Ofsayt tuzağı ortak hedef çizgisi ve .55 sn hareket penceresi, pozisyon alma ile tetik zamanı, uygun rakip koşusu ve hat düzeni koşulları. Gerçek pas anı konumu ile ofsayt kararı korunur. Deneme, pencere içi pas ve başlangıç çizgisine göre yeni oluşan, düdükle sonuçlanan ofsayt ayrı ölçülür. V11.88.1 kapalı/açık test korunur. Teknik maçlar: [{"goals":[1,0],"stats":[{"attempt":7,"pass":6,"success":0,"off":0},{"attempt":0,"pass":0,"success":0,"off":0}],"finite":true},{"goals":[1,0],"stats":[{"attempt":0,"pass":0,"success":0,"off":0},{"attempt":6,"pass":5,"success":0,"off":0}],"finite":true}]. 50 maç denge testi ve tarayıcı doğrulaması bekleniyor. Ana oyun değişmedi.

## V11.89 kullanıcı testi — 50 maç, ofsayt kapalı/açık
Galibiyet 36/30/34; gol 1.20/1.02; şut 9.26/9.20; rakip ofsayt .04/.08 (2/4 olay); açık yakalanma .78/.88; çizgi 32.0/32.5 m; enerji 71.48/71.39. Ekranda yeni tuzak deneme/pas/başarı satırı görünmüyor. GitHub index/app/worker sürüm referansları 11.89 ve app rapor satırı doğrulandı; yayımlanmış tarayıcı kodu doğrulanmadı. Önce önbellek/yayın sürümü kontrolü; sonuç kesin tuzak etkinliği kanıtı değil. Motor değiştirilmedi.

## V11.89 ikinci kullanıcı testi — 50 maç, ofsayt kapalı/açık
Yeni rapor satırı tarayıcıda göründü. Galibiyet 38/30/32; gol 1.04/1.00; şut 8.24/9.00; xG .85/1.03; rakip ofsayt .02/.14 (1/7 olay); açık yakalanma .84/.96; çizgi 32.4/32.4m; enerji 71.45/71.31. Açık takım 437 tuzak denemesi, 352 pencere içi pas, 1 kredili ofsayt (%0.23 deneme başına), kapalı takım 0. Öneri: tetiklemeyi gerçek ileri koşu ve ileri pas fırsatıyla sınırla; pas kararında kısa algı/karar gecikmesi, pozisyon ve pas becerisi; ofsayt hükmü gerçek pas anındaki konumdan değişmeden verilsin. 50 maç rastlantısal belirsizlik içerir; motor değiştirilmedi.

## V11.90
Tuzak tetikleme gerçek ileri forvet koşusu, pas koridoru, çizgiye yakınlık ve daha sıkı hat düzeni ile sınırlandı. Ortak hedef en öndeki savunmacının biraz ilerisi; pozisyon becerisi tepki süresini etkiler. Aktif tuzağın ilk kısa algı penceresinde pas seçiminde önceki konum bilgisi kullanılır, hakem kararı değişmedi. İleri pas sayacı eklendi. Teknik maçlar: [{"goals":[1,1],"stats":[{"attempt":4,"pass":4,"forward":2,"success":0,"off":0},{"attempt":0,"pass":0,"forward":0,"success":0,"off":0}],"finite":true},{"goals":[0,1],"stats":[{"attempt":0,"pass":0,"forward":0,"success":0,"off":0},{"attempt":2,"pass":1,"forward":1,"success":0,"off":0}],"finite":true}]. 50 maç kullanıcı testi bekleniyor. Ana oyun değişmedi.

## V11.90 kullanıcı testi — 50 maç ofsayt kapalı/açık
Galibiyet 36/32/32 (kapalı/beraberlik/açık); gol 1.22/1.16; şut 9.16/9.42; xG 1.00/1.01; rakip ofsayt .06/.06; açık yakalanma 1.02/1.00; enerji 71.60/71.75. Açık takım 132 deneme, 108 pas, 62 ileri pas, 1 başarı (%0.76); önceki 437 deneme ve 1 başarıya göre tetikleme azaldı ama etkinlik artmadı. Sonraki öneri: gerçek pas anı ve koşu zamanlaması için kontrollü senaryo testleri; pas hedefinin tuzak öncesi/sonrası konumu, hattın hareketi ve ofsayt düdüğü ayrı ölçülsün. Yüksek çizgi 90 ile açık/kapalı karşılaştırması da gerekli. Motor değiştirilmedi.

## V11.91
Sadece ölçüm ve test düzeni değişti; saha davranışları ve ofsayt hükmü korunuyor. Tuzak esnasında çizgi ilerlemesi, hedef koşucuya pas, yeni ofsayt konumu ve düdük sayısı, ileri pas hedefinin çizgiye mesafesi başlangıç/pas anı ölçülüyor. İki takım çizgi 90, ofsayt 0/1, eşit güç, taraf dönüşümlü 50 maç testi varsayılan seçildi. Teknik maçlar: [{"goals":[1,2],"stats":[{"attempt":2,"pass":2,"forward":2,"advance":3.265429812324512,"runner":1,"flag":0,"success":0},{"attempt":0,"pass":0,"forward":0,"advance":0,"runner":0,"flag":0,"success":0}],"finite":true},{"goals":[1,1],"stats":[{"attempt":0,"pass":0,"forward":0,"advance":0,"runner":0,"flag":0,"success":0},{"attempt":4,"pass":4,"forward":3,"advance":6.363902400069995,"runner":2,"flag":0,"success":0}],"finite":true}]. Tarayıcı ve 50 maç sonucu bekleniyor. Ana oyun değişmedi.

## V11.91 kullanıcı testi — 50 maç, iki takım çizgi 90, ofsayt 0/1
Galibiyet 40/30/30; gol 1.00/.90; şut 8.44/7.60; xG .88/.73; pas isabeti 68.0/67.7%; rakip ofsayt .28/.30; açık yakalanma 1.22/1.14. Açık takım 140 deneme, 130 pencere içi pas, 115 ileri pas, 61 hedef koşucuya pas, 3 yeni ofsayt konumu ve 3 düdük (%2.14 deneme başına). Pas anında çizgi ortalama 1.23m ilerledi; ileri pas hedefi mesafesi önce 5.47m, pas anında 3.80m. Zamanlama/hareket mesafesi olası sorun; tüm pas hedefleri aynı koşucu değil, ortalamalar nedensellik kanıtlamaz. Sonraki öneri sabit kontrollü iki taraflı senaryo, gerçek hareket ve tetikleme zamanını ölçüp iyileştir; gerçek konuma göre ofsayt kararı korunsun. Pas isabetinin yüksek çizgi karşılaşmasında düşük olması ayrıca incelenecek. Motor değiştirilmedi.

## V11.92
Ofsayt tuzağı erken tetiklenir, ileri koşu yakalama penceresi genişletildi; ortak hedef öne alındı, aktif savunmacıların hız/ivmesi artırıldı ve yatay sapma sınırlandı. Hız ve enerji çarpanları, gerçek pas anı ofsayt kararı ve önceki taktikler korundu. İki taraflı kontrollü başlangıç senaryosu ve tam maç teknik testi: [{"side":0,"scenario":{"triggered":true,"trace":[{"attempt":1,"active":true,"line":160.32711625429442,"flight":false},{"attempt":1,"active":true,"line":162.60107053070442,"flight":false},{"attempt":1,"active":true,"line":165.6175072565614,"flight":true}]},"goals":[4,1],"stats":[{"attempt":7,"passes":6,"advance":13.93841803449359,"success":0,"flag":0},{"attempt":0,"passes":0,"advance":0,"success":0,"flag":0}],"finite":true},{"side":1,"scenario":{"triggered":true,"trace":[{"attempt":1,"active":true,"line":160.31488835961716,"flight":false},{"attempt":1,"active":true,"line":162.4912983705575,"flight":false},{"attempt":1,"active":true,"line":165.3808879233371,"flight":true}]},"goals":[0,0],"stats":[{"attempt":0,"passes":0,"advance":0,"success":0,"flag":0},{"attempt":7,"passes":6,"advance":15.368252095176915,"success":0,"flag":0}],"finite":true}]. 50 maç yüksek çizgi 90 kapalı/açık testi bekleniyor; etkinlik doğrulanmadı. Ana oyun değişmedi.

## V11.92 kullanıcı testi — 50 maç, iki takım çizgi 90, ofsayt 0/1
Galibiyet 38/32/30; gol .96/.84; şut 8.38/8.48; xG .81/.80; rakip ofsayt .24/.36 (12/18); açık yakalanma 1.26/1.06; enerji 70.06/69.91; pas isabeti 68.7/67.5. Açık takım 239 deneme, 204 pas, 155 ileri pas, 69 hedef koşucuya pas, 5 yeni ofsayt konumu ve 5 düdük (%2.09); çizgi ilerlemesi 2.09m, ileri pas hedefi mesafesi 7.01→4.75m. V11.91'e göre hat hareketi ve başarı sayısı arttı, deneme başına başarı değişmedi. Öneri: ofsaytı geçici sabitle, diziliş testlerine geç. Yüksek çizginin 50/90 üstünlüğü ve düşük pas isabeti genel denge testlerinde tekrar ele alınmalı. Motor kodu değiştirilmedi.

## V11.93
Ofsayt V11.92 geçici sabitlendi. 10 formasyonun her biri 4-3-3'e karşı, kontrol 4-3-3/4-3-3 dahil 50 maç; toplam 500. Eşit başlangıç ratingi, diğer ayarlar varsayılan, 25/25 taraf değişimi. Rapor gol, galibiyet, beraberlik, şut, xG, top, pas isabeti, top kapma, orta, karşı karşıya, kontra, açık yakalanma, enerji ve merkez top süresi. Motor davranışı değişmedi. Teknik maçlar: [{"formation":"5-4-1","goals":[0,1],"shots":[5,6],"finite":true,"elapsed":300},{"formation":"3-4-3","goals":[0,2],"shots":[6,15],"finite":true,"elapsed":300},{"formation":"4-2-3-1","goals":[0,4],"shots":[4,14],"finite":true,"elapsed":300}]. Sahte maç verisi ile test akışı 10 eşleşme, 500 maç ve ayar geri yükleme doğrulandı; gerçek toplu tarayıcı testi bekleniyor. Ana oyun değişmedi.

## V11.93 kullanıcı testi — 500 maç diziliş kıyaslaması
Her eşleşme 50 maç, güç 75, diğer taktikler aynı, 25/25 taraf. Satırlar diziliş: G/B/M %, gol ve şut (diziliş / 4-3-3), topa sahip olma (diziliş).
4-3-3: 32/24/44, 1.16/1.34, 9.38/9.44, %49.5.
4-4-2: 2/22/76, .20/1.82, 2.98/12.92, %64.2.
4-2-3-1: 6/14/80, .38/1.80, 4.16/12.20, %65.6.
3-5-2: 6/20/74, .18/1.64, 2.96/11.08, %64.9.
3-4-3: 2/24/74, .18/1.50, 4.40/9.44, %62.2.
5-3-2: 4/26/70, .16/1.28, 2.66/11.20, %64.2.
5-4-1: 10/34/56, .18/1.02, 4.20/7.82, %68.2.
4-1-4-1: 6/30/64, .16/1.14, 5.22/8.42, %65.4.
4-4-1-1: 10/28/62, .36/1.08, 4.92/9.74, %67.1.
4-3-1-2: 4/16/80, .30/1.74, 3.20/11.66, %61.4.
4-3-3 diğer dokuz formasyona karşı 318/450 galibiyet (%70.67). Kod incelemesinde hareket blokları hâlâ 4-3-3 sabit indeksleri (i>=8 forvet, i>=5 orta saha, i<=4 savunma, i=9 santrfor, i=8/10 kanat) kullanıyor. Örneğin 5-4-1'de i=5 savunmacı iken orta saha, i=9 orta saha iken santrfor gibi hareket edebiliyor. V11.94 öneri: formasyon satırlarından dinamik rol, hat ve genişlik türet; sabit indeksli hareketleri, pas/orta seçimlerini ve duran top rol seçimlerini aşamalı düzelt; 4-3-3 referansını mümkün olduğunca koru, yapay güç bonusu yok. Motor davranışı bu aşamada değiştirilmedi. Ana oyun değişmedi.

## V11.94
Formasyon satırlarından dinamik rol tablosu: savunma/orta saha/forvet, merkez/kanat ve hat sırası. Ana hareket blokları, başlama vuruşu, pas adayları, uzun kaleci topu ve bazı duran top/kanat davranışları gerçek rollere bağlandı. 2 kişilik hatların genişliği daraltıldı. 4-3-3 dışı sabit başlangıç konumu karışımı kaldırıldı; 4-3-3 temel hareket formülleri büyük ölçüde korundu. Teknik maçlar: [{"formation":"4-3-3","counts":[4,3,3],"kick":9,"goals":[0,0],"shots":[6,7],"finite":true,"elapsed":300},{"formation":"4-4-2","counts":[4,4,2],"kick":9,"goals":[1,0],"shots":[12,6],"finite":true,"elapsed":300},{"formation":"4-2-3-1","counts":[4,5,1],"kick":10,"goals":[2,0],"shots":[9,10],"finite":true,"elapsed":300},{"formation":"3-5-2","counts":[3,5,2],"kick":9,"goals":[0,1],"shots":[11,10],"finite":true,"elapsed":300},{"formation":"3-4-3","counts":[3,4,3],"kick":9,"goals":[2,2],"shots":[12,10],"finite":true,"elapsed":300},{"formation":"5-3-2","counts":[5,3,2],"kick":9,"goals":[2,0],"shots":[15,8],"finite":true,"elapsed":300},{"formation":"5-4-1","counts":[5,4,1],"kick":10,"goals":[0,2],"shots":[11,8],"finite":true,"elapsed":300},{"formation":"4-1-4-1","counts":[4,5,1],"kick":10,"goals":[1,2],"shots":[15,12],"finite":true,"elapsed":300},{"formation":"4-4-1-1","counts":[4,5,1],"kick":10,"goals":[0,0],"shots":[2,4],"finite":true,"elapsed":300},{"formation":"4-3-1-2","counts":[4,4,2],"kick":9,"goals":[2,0],"shots":[11,4],"finite":true,"elapsed":300}]. 10×50 kullanıcı testi bekleniyor; tüm taktiklerin dengesi doğrulanmadı. Ana oyun değişmedi.

## V11.94 kullanıcı testi — 500 maç, diziliş/4-3-3
Her eşleşme 50, güç 75, diğer taktikler aynı, 25/25 taraf. G/B/M %, gol, şut, xG, topa sahip olma (ilk/ikinci):
4-3-3: 50/24/26; 1.44/1.06; 9.98/8.86; 1.12/.90; 50.4/49.6.
4-4-2: 44/24/32; 1.06/.82; 9.06/8.74; .83/.89; 49/51.
4-2-3-1: 38/30/32; .90/.88; 9.14/7.22; .97/.69; 49.8/50.2.
3-5-2: 34/32/34; 1.18/1.20; 10.86/8.74; 1.23/.99; 50.4/49.6.
3-4-3: 28/26/46; 1.30/1.66; 10.10/10.16; 1.21/1.25; 50.9/49.1.
5-3-2: 72/22/6; 1.60/.40; 10.64/6.10; 1.03/.63; 47.6/52.4.
5-4-1: 46/34/20; .90/.54; 9.52/6.28; 1.08/.66; 51.7/48.3.
4-1-4-1: 48/30/22; 1.66/.86; 12.26/7.58; 1.42/.77; 45.8/54.2.
4-4-1-1: 24/40/36; .40/.58; 4.90/6.10; .51/.65; 58.9/41.1.
4-3-1-2: 38/40/22; 1.26/.78; 11.36/7.02; 1.16/.72; 45.8/54.2.
4-3-3 diğer 9 dizilişe karşı 125/450 galibiyet (%27.78), rakipler 186/450 (%41.33), beraberlik 139/450 (%30.89). Önceki %70.67 4-3-3 galibiyet avantajı kalktı. 5-3-2 36/50 galibiyet, xG farkı .40 iken gol farkı 1.20; şut ve xG avantajı var ama bitiricilik/kurtarış varyansı da etkili olabilir. 4-4-1-1 düşük şut, .44 açık oyun orta, .40 kontra şut, %81.5 merkez top süresi. 3-4-3 ve 3-5-2 açık yakalanma 1.70/1.72. Kontrol eşleşmesinde %50/%26 galibiyet farkı örneklem belirsizliği gösterir. V11.95 öneri: 5-3-2 bek/kanat dengesi ve 4-4-1-1 ikinci forvet bağlantı rolünü incele; 3'lü savunma kanat örtüsünü kontrol et. Önce dar kapsamlı rol düzeltmesi, yapay skor/güç bonusu yok, 50 maçlık hedefli testler. Motor değiştirilmedi; ana oyun değişmedi.

## V11.95
5-3-2'de açık oyunda kanat beklerinin topun konumuna ve mentaliteye göre ileri çıkış sınırı; 4-4-1-1'de geniş orta sahaların holding gibi davranması düzeltildi, ikinci forvet bağlantısı ve geniş destek; 3-4-3/3-5-2 alan savunmasında top tarafındaki geniş orta saha dış stoperi destekler. Diğer dizilişlerin kendi rol kuralları korunur; skor/güç bonusu yok. 4 hedef diziliş / 4-3-3, eşit güç, 50 maç/çift, 200 toplam, taraf değişimli test eklendi; eski 500 maç testi korundu. Teknik maçlar: [{"formation":"5-3-2","side":0,"goals":[2,0],"shots":[7,8],"finite":true,"elapsed":300},{"formation":"5-3-2","side":1,"goals":[2,2],"shots":[12,7],"finite":true,"elapsed":300},{"formation":"4-4-1-1","side":0,"goals":[0,0],"shots":[7,6],"finite":true,"elapsed":300},{"formation":"4-4-1-1","side":1,"goals":[0,2],"shots":[8,6],"finite":true,"elapsed":300},{"formation":"3-4-3","side":0,"goals":[1,1],"shots":[16,8],"finite":true,"elapsed":300},{"formation":"3-4-3","side":1,"goals":[1,2],"shots":[11,11],"finite":true,"elapsed":300},{"formation":"3-5-2","side":0,"goals":[0,3],"shots":[6,13],"finite":true,"elapsed":300},{"formation":"3-5-2","side":1,"goals":[2,1],"shots":[13,6],"finite":true,"elapsed":300}]. Yapay örnek sonuçlarıyla test menüsü ve toplama akışı doğrulandı. Gerçek kullanıcı toplu testi ve görsel doğrulama bekleniyor; ana oyun değişmedi.

## V11.95 kullanıcı testi — hedefli 200 maç
Her eşleşme 50 maç, eşit güç 75, diğer taktikler aynı, 25/25 taraf. G/B/M %, gol, şut, xG, topa sahip olma, açık yakalanma (hedef / 4-3-3):
5-3-2: 52/38/10; 1.10/.46; 9.38/6.30; .88/.56; 47.2/52.8; .76/.88. Karşı karşıya 1.52/.30.
4-4-1-1: 42/38/20; .90/.58; 8.94/6.88; .96/.67; 48.8/51.2; 1.02/.72. Açık oyun orta 3.56/5.30; kontra şut 1.46/1.20.
3-4-3: 32/22/46; 1.32/1.64; 10.60/10.64; 1.17/1.30; 50.9/49.1; 1.58/.98. Karşı karşıya 1.76/3.50.
3-5-2: 40/26/34; 1.50/1.38; 11.14/9.04; 1.16/1.10; 49.6/50.4; 2.06/1.00. Karşı karşıya 2.00/2.46.
V11.94'e göre 4-4-1-1 hücum üretimi belirgin iyileşti, 5-3-2 üstünlüğü azaldı ama mağlubiyet 5/50, rakip karşı karşıya .30. 3-4-3 ve 3-5-2 galibiyet dağılımları kabul edilebilir; 3-5-2 açık yakalanma arttı. Öneri: 5-3-2'yi farklı rakip dizilişlere karşı 50 maç/çift kontrol ederek genel üstünlük mü eşleşme avantajı mı ayırt et; 3-5-2 top kaybında kanat/merkez örtüsünü incele. 4-4-1-1 ve 3-4-3 şimdilik sabit. 50 maç örneklem belirsizliği nedeniyle zorunlu galibiyet hedefi yok. Motor kodu değiştirilmedi; ana oyun değişmedi.

## V11.96
5-3-2 davranışı değiştirilmedi; farklı rakiplere karşı eşleşme testi eklendi (4-4-2, 4-2-3-1, 3-4-3). 3-5-2 alan savunmasında gerçek açık oyun top kaybı sonrasındaki ilk 3 saniye geniş orta sahalar ve merkezdeki bir orta saha, gerideki hat ve top konumuna göre dönüş hedefi alır; pres yapan oyuncular ve duran toplar hariç. Mevcut hız/enerji/pozisyon etkileri korunur. Açık yakalanma sayacı top kaybı anında ölçüldüğünden dönüş değişikliğinin doğrudan ölçüsü değildir; rakip kontra şut/xG ve karşı karşıya da değerlendirilmeli. 3-5-2/4-3-3 tekrar testi ile birlikte 4×50, toplam 200 maç. Teknik maçlar: [{"pair":["5-3-2","4-4-2"],"flip":0,"goals":[2,0],"shots":[12,9],"exposed":[2,0],"finite":true,"elapsed":300},{"pair":["5-3-2","4-4-2"],"flip":1,"goals":[0,2],"shots":[5,6],"exposed":[0,1],"finite":true,"elapsed":300},{"pair":["5-3-2","4-2-3-1"],"flip":0,"goals":[1,0],"shots":[7,9],"exposed":[0,0],"finite":true,"elapsed":300},{"pair":["5-3-2","4-2-3-1"],"flip":1,"goals":[0,0],"shots":[2,8],"exposed":[3,0],"finite":true,"elapsed":300},{"pair":["5-3-2","3-4-3"],"flip":0,"goals":[3,2],"shots":[13,13],"exposed":[1,1],"finite":true,"elapsed":300},{"pair":["5-3-2","3-4-3"],"flip":1,"goals":[2,0],"shots":[9,10],"exposed":[0,2],"finite":true,"elapsed":300},{"pair":["3-5-2","4-3-3"],"flip":0,"goals":[0,1],"shots":[11,11],"exposed":[1,3],"finite":true,"elapsed":300},{"pair":["3-5-2","4-3-3"],"flip":1,"goals":[0,3],"shots":[8,10],"exposed":[2,0],"finite":true,"elapsed":300}]. Sahte verilerle rapor akışı doğrulandı; gerçek 200 maç testi bekleniyor. Ana oyun değişmedi.

## V11.96 kullanıcı testi — 200 maç, farklı rakipler
50 maç/çift, güç 75, eşit taktikler, 25/25 taraf. G/B/M %, gol, şut, xG, topa sahip olma, kontra şut, açık yakalanma, karşı karşıya (ilk/ikinci):
5-3-2 / 4-4-2: 30/40/30; 1.04/1.02; 7.66/9.16; .75/.90; 51.5/48.5; .70/1.90; .96/1.28; .92/.72.
5-3-2 / 4-2-3-1: 50/30/20; 1.04/.60; 8.44/7.80; .78/.78; 50.7/49.3; 1.36/1.48; .68/.88; .82/.66.
5-3-2 / 3-4-3: 76/16/8; 2.18/.72; 14.44/6.88; 1.65/.72; 46.5/53.5; 3.42/.76; .48/2.38; 4.44/.44.
3-5-2 / 4-3-3: 30/26/44; 1.18/1.38; 10.42/9.94; 1.14/1.14; 49.4/50.6; 1.80/1.50; 1.68/1.06; 1.66/3.28.
5-3-2 her rakibe karşı üstün değil, 3-4-3 karşısında aşırı geçiş avantajı gözleniyor. 3-5-2 açık yakalanma 2.06→1.68, fakat sayaç top kaybı anında ölçüldüğünden geri dönüş düzeltmesinin doğrudan kanıtı değil; rakip kontra şut 1.48→1.50, karşı karşıya 2.46→3.28, yenilen gol 1.38 sabit. Öneri: 3-4-3 topa sahipken geride güvenlik ve top kaybında dış stoper/merkez örtüsü için dar kapsamlı rol düzenlemesi; 5-3-2'yi doğrudan zayıflatma. 3-5-2'de top kaybı sonrası rakibin şut/karşı karşıya üretimini ölç; gerekirse önceki dönüş değişikliğini yeniden değerlendir. Sonra oyuncu özellikleri ve takım gücü testleri. 50 maç/çift belirsizliği korunur. Motor değiştirilmedi; ana oyun değişmedi.

## V11.97
3-4-3 açık oyun hücumunda topun gerisinde bir merkez orta saha ve uzak kanadın kontrollü desteği (mentaliteye bağlı); 3-4-3 ve 3-5-2 alan savunmasında gerçek top kaybından sonraki ilk 3 saniyede merkez stoper ve boş koşucuya en uygun stoper savunma hedefini ayarlar. Pres, duran top, pas uçuşu, kombinasyon koşucusu ve ofsayt tuzağı öncelikleri korunur. Diğer sekiz dizilişe özel hareket kuralları değişmedi. Yeni son kontrol 5-3-2/3-4-3 ve 3-5-2/4-3-3, 50 maç/çift, toplam 100. Teknik maçlar: [{"pair":["5-3-2","3-4-3"],"flip":0,"goals":[0,0],"shots":[11,7],"oneOnOne":[2,0],"finite":true,"elapsed":300},{"pair":["5-3-2","3-4-3"],"flip":1,"goals":[5,0],"shots":[17,3],"oneOnOne":[7,1],"finite":true,"elapsed":300},{"pair":["3-5-2","4-3-3"],"flip":0,"goals":[1,3],"shots":[9,8],"oneOnOne":[1,2],"finite":true,"elapsed":300},{"pair":["3-5-2","4-3-3"],"flip":1,"goals":[1,0],"shots":[10,9],"oneOnOne":[1,1],"finite":true,"elapsed":300}]. Sahte verilerle rapor akışı doğrulandı; gerçek 100 maç testi bekleniyor. Ana oyun değişmedi.

## V11.97 kullanıcı testi — üçlü savunma son kontrol, 100 maç
Her eşleşme 50 maç, güç 75, aynı taktik, 25/25 taraf. G/B/M %, gol, şut, xG, topa sahip olma, karşı karşıya, kontra şut, açık yakalanma (ilk/ikinci):
5-3-2 / 3-4-3: 78/14/8; 2.06/.48; 14.02/5.34; 1.59/.48; 45.3/54.7; 4.40/.32; 3.74/.78; .48/1.60.
3-5-2 / 4-3-3: 32/26/42; 1.02/1.30; 9.72/9.64; 1.01/1.10; 49.6/50.4; 1.52/2.90; 1.74/1.32; 2.02/1.06.
V11.96 ile kıyas: 3-4-3 açık yakalanma 2.38→1.60 ama rakip karşı karşıya 4.44→4.40, 5-3-2 galibiyet %76→78; eşleşme üstünlüğü çözülmedi. 3-5-2 galibiyet %30→32, yenilen gol 1.38→1.30, rakip karşı karşıya 3.28→2.90, açık yakalanma 1.68→2.02. 50 maç örneklem belirsizliği var. Öneri: formasyonları geçici sabitle, çözülmeyen eşleşme ve yüksek defans çizgisi konularını genel denge aşamasına bırak. V11.98 takım gücü testleri: aynı diziliş/taktik, 75/75 kontrol, 70/80, 65/85, 60/90, her eşleşme 50 maç, taraf dönüşümlü; mevcut oyuncu özelliklerinden kaynaklanan güç farkı, yapay skor bonusu yok. Sonra 8 saha oyuncusu ve 8 kaleci özelliğini ayrı ayrı kontrollü test et. Motor kodu değiştirilmedi; ana oyun değişmedi.

## V11.98
Kullanıcı 200 maç yerine toplam 50 istedi. Yeni güç testi: 75/75 20, 70/80 10, 65/85 10, 60/90 10; 4-3-3, varsayılan eşit taktikler, eşit taraf değişimi. Mevcut attributes() ile rating farkı, motor kodu değişmedi. Rapor G/B/M, gol, şut, xG, top, pas, top kapma, çalım, kurtarış, enerji, karşı karşıya, kontra, faul, skor farkı ve sık skorları içerir. Teknik maçlar: [{"ratings":[75,75],"actual":[74.99,74.81],"goals":[2,0],"shots":[4,7],"finite":true,"elapsed":300},{"ratings":[70,80],"actual":[69.72,79.86],"goals":[1,1],"shots":[9,10],"finite":true,"elapsed":300},{"ratings":[65,85],"actual":[65.37,84.41],"goals":[2,6],"shots":[3,17],"finite":true,"elapsed":300},{"ratings":[60,90],"actual":[60.12,89.4],"goals":[0,5],"shots":[4,17],"finite":true,"elapsed":300}]. Sahte veri ile 50 maç dağılımı ve ayar geri yüklemesi doğrulandı. Tarayıcı gerçek 50 maç testi bekleniyor; küçük örneklem ön tarama. Ana oyun değişmedi.

## V11.98 kullanıcı testi — 50 maç takım gücü
4-3-3, aynı taktikler, eşit taraf dağılımı. İlk/ikinci takım, G/B/M adet; gol, şut, xG, topa sahip olma, pas isabeti, top kapma, çalım başarısı, kurtarış, enerji, karşı karşıya, kontra şut:
75/75 (20): 11/5/4; 1.35/.90; 9.45/8.55; 1.08/.98; 51.3/48.7%; 83.7/82.3%; 2.45/3.00; 41.3/47.4%; 76.6/72.2%; 71.34/71.35%; 1.70/1.30; 1.25/1.40; maks fark 3.
70/80 (10): 0/0/10; .40/2.60; 5.40/11.70; .48/1.49; 49.8/50.2%; 80.2/86.0%; 3.10/2.40; 35.9/41.4%; 57.4/84%; 69.90/73.69%; .40/2.50; .40/2.10; maks fark 4.
65/85 (10): 0/0/10; 0/4.30; 3.30/16.00; .27/2.14; 48.2/51.8%; 77.9/86.2%; 1.50/5.80; 30.8/46.9%; 54.7/100%; 68.06/75.42%; .30/4.80; .20/2.80; maks fark 6.
60/90 (10): 0/0/10; 0/7.90; 2.60/20.80; .29/2.67; 49.4/50.6%; 77.7/89.4%; 1/9.10; 12.1/62%; 38.3/100%; 66.39/77.83%; .50/7.00; .50/4.00; maks fark 12.
Tüm güç farkı eşleşmelerinde güçlü takım 30/30 kazandı. 60/90'da güçlü gol/xG 7.90/2.67, şut üretimi ve bitiricilik-kaleci etkisinin birleşimi aşırı olabilir. Küçük örneklem kesin oran kanıtı değil; 75/75 kontrolündeki fark da belirsizliği gösteriyor. V11.99 öneri: şut kalitesi, bitiricilik, kaleci kurtarış ve hız/ikili mücadele özelliklerinin birikimli etkisini kodda incele; önce tekrarlanan bitiricilik/kaleci çarpanlarını dar kapsamlı düzelt, özellik etkisini koru, skor zorlaması veya yapay galibiyet bonusu yok. Aynı toplam 50 maç testi. Motor değiştirilmedi; ana oyun değişmedi.

## V11.99
Kullanıcı 16 özelliğin ayrı ölçülmesini onayladı. Tek özellik testinde saha oyuncusu/kaleci ayrı grup, seçilen özellik 60/90, diğer tüm özellikler tam 75, 4-3-3 ve aynı taktik, eşit taraf değişimi. 10 maç varsayılan, 20/50 seçenek. Normal maçta attributes() değişmedi; test override yalnız testing ve attributeTrial koşuluyla etkin. Kaleci kısa/uzun dağıtım deneme/isabet, tutma/sektirme ve orta toplama sayaçları eklendi. Henüz etki katsayıları değiştirilmedi; önce ölçüm. Teknik doğrulama: {"checks":32,"matches":[{"group":"out","key":"pace","goals":[5,1],"shots":[18,5],"finite":true,"elapsed":300},{"group":"out","key":"finishing","goals":[2,1],"shots":[8,11],"finite":true,"elapsed":300},{"group":"keeper","key":"handling","goals":[1,2],"shots":[14,8],"finite":true,"elapsed":300},{"group":"keeper","key":"longPass","goals":[1,1],"shots":[12,7],"finite":true,"elapsed":300}]}. Sahte veri ile UI ve ayar dönüşü doğrulandı. Gerçek tarayıcı testleri bekleniyor. Ana oyun değişmedi.

## V11.99 kullanıcı testi — saha oyuncusu hız 60/90, 10 maç
Diğer özellikler tam 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 0/0/10; gol .40/2.40; şut 4.80/15.20; xG .51/1.84; isabetli şut 1.80/8.20; pas isabeti 80.4/84.6%; top 54.7/45.3%; top kapma 1.00/5.40; faul 3.30/9.80; çalım 11.80/6.40, başarılı 3.20/4.40 (%27.1/68.8); enerji 69.81/72.96; karşı karşıya .70/5.10; kontra şut .50/4.00. Hız tek başına kuvvetli avantaj gösterdi; hareket hızı, topa erişim, koşu mesafesi ve ikili mücadele geometrisinin birikimli etkisi incelenmeli. 10 maç ve tüm 10 saha oyuncusunda aynı özellik farkı, tek futbolcu etkisi veya kesin kazanma olasılığı değildir. V12.00 öneri: önce hareket hızı çarpanı ve hızın tekrar kullanıldığı koşu/ara pas formüllerini incele, gerekirse hız etkisini dar kapsamlı azalt, top kapma/çalım formüllerine yapay karşı bonus verme. Aynı 10 maçla ön kontrol. Motor değiştirilmedi; ana oyun değişmedi.

## V12.00
Hız 60/90 testinde 0/0/10 nedeniyle yalnız hız etkileri dengelendi. Saha oyuncusu hız çarpanı 1+(v-75)/85 yerine 1+(v-75)/190; 75 referansı aynı, kaleci çevikliği ve genel rating() değişmedi. Ara pas/koşu formüllerinde paceFactor kullanıldı, kanat kontra pas adayı hız puanı eğimi .35→.15 (75 tabanı korundu), içe kat etmede hız etkisi azaltıldı. Çalım düellosu hız ağırlığı hücum .30→.12, savunma .20→.08; çıkarılan ağırlık sabit 75 referansına taşındı, diğer özellikler aynı. Skor bonusu yok. Aynı başlangıç RNG tohumlarıyla iki eski ve iki yeni teknik maç: [{"seed":2026,"before":{"speed":[0.8235294117647058,1.1764705882352942],"goals":[0,2],"shots":[3,18],"xg":[0.44,2.24],"tackles":[0,3],"finite":true,"elapsed":300},"after":{"speed":[0.9210526315789473,1.0789473684210527],"goals":[1,1],"shots":[7,9],"xg":[0.67,1.17],"tackles":[1,3],"finite":true,"elapsed":300}},{"seed":2027,"before":{"speed":[0.8235294117647058,1.1764705882352942],"goals":[0,0],"shots":[1,16],"xg":[0.16,1.79],"tackles":[1,4],"finite":true,"elapsed":300},"after":{"speed":[0.9210526315789473,1.0789473684210527],"goals":[4,1],"shots":[7,15],"xg":[1.49,2.09],"tackles":[3,8],"finite":true,"elapsed":300}}]. Olay akışları farklılaşabilir; küçük teknik örnek denge kanıtı değil. Kullanıcı hız 60/90 10 maç testi bekleniyor. Ana oyun değişmedi.

## V12.00 kullanıcı testi — hız 60/90, 10 maç
Diğer tüm özellikler 75, aynı taktik/diziliş, 5/5 taraf. G/B/M 3/5/2; gol 1.00/1.10; şut 7.60/12.20; xG .89/1.43; isabetli şut 3.90/5.90; pas isabeti 82.2/85.1%; top 53.1/46.9%; top kapma 2.80/3.00; çalım başarısı 35.6/49.2%; karşı karşıya .70/2.70; kontra şut 1.00/2.80; enerji 70.58/71.83; faul 4.60/6.80. V11.99 0/0/10 galibiyet dağılımından 3/5/2'ye geldi; şut/xG avantajı korunuyor, top kapma farkı azaldı. Küçük örneklem ve tüm saha oyuncularının hızının değişmesi nedeniyle kesin denge veya tek oyuncu etkisi çıkarılamaz. Hız katsayısı geçici sabitlensin. Sıradaki test mevcut V12.00 ile saha oyuncusu Şut 60/90, 10 maç; diğer tüm özellikler 75. Şut sayısı, isabet, xG, gol/şut ve bitiricilikle etkileşim değerlendirilecek. Motor kodu değiştirilmedi, ana oyun değişmedi.

## V12.00 kullanıcı testi — şut 60/90, 10 maç
Diğer özellikler 75, aynı taktik/diziliş, 5/5 taraf. G/B/M 4/2/4; gol 1.50/1.00; şut 8.50/10.10; xG 1.05/.98; isabetli şut 4.30/4.80; şut isabeti %50.6/47.5; gol/şut %17.6/9.9; pas isabeti %84.1/84.1; top %51/49; karşı karşıya 1.90/1.20; kontra şut .80/1.40; kurtarış %79.2/65.1. Yüksek şut daha fazla şut üretti fakat pozisyon kalitesi ve gol üstünlüğü yok; 10 maç kesin etki kanıtı değil. Öneri: V12.00 değişmeden önce bitiricilik 60/90 10 maç test et, ardından şut ve bitiricilik etkisini birlikte incele. Hedef: şut özelliği güç, uzak mesafe ve frikik; bitiricilik yakın mesafe, plase ve karşı karşıya isabet/kalite. Yapay gol bonusu yok. Motor değiştirilmedi; ana oyun değişmedi.

## V12.00 kullanıcı testi — bitiricilik 60/90, 10 maç
Diğer tüm özellikler 75, aynı taktik/diziliş, 5/5 taraf. G/B/M 1/4/5; gol 1.10/1.80; şut 9.60/10.30; xG 1.16/1.31; isabetli şut 4.50/5.60; şut isabeti 46.9/54.4%; gol/şut 11.5/17.5%; enerji 71.61/71.54%; karşı karşıya 1.20/2.00. Bitiricilik ilk testte beklenen yönde, geçici koru. Şut testinde yüksek değer daha çok şut fakat düşük gol/isabet; tek 10 maçtan ters etki çıkarılamaz. V12.01 öneri: şut gücü/uzak mesafe ve bitiricilik yakın mesafe ayrımını kodda incele; kontrollü aynı konum şut senaryolarıyla doğrula, gerekirse dar kapsamlı düzelt. Sonra pas testi. Motor değiştirilmedi; ana oyun değişmedi.

## V12.01
Şut ve bitiricilik görev ayrımı: normal şut isabetinde mesafeye göre şut ağırlığı 0→.48 (90–180 saha birimi), bitiricilik kalan ağırlığı taşır. Yakın vuruş ve penaltıda bitiricilik, direkt frikikte önceki .65 şut/.35 bitiricilik isabet ağırlığı korunur. Şut kalitesinde benzer mesafe ayrımı, frikikte .35 şut; şut hızı değişmedi. Şut seçimi bonusu uzaklık ve açık şut yoluna bağlandı; 75/75 referansı korunur. Diğer özellik katsayıları değişmedi, yapay skor bonusu yok. Kontrollü sabit konum ve RNG, 400 hesaplama/koşul (hedef kale ağzı, gerçek isabet/gol değil): {"before":[{"key":"shot","distance":70,"value":60,"error":12.14,"goalMouth":98.25,"duration":0.324,"quality":0.65},{"key":"shot","distance":70,"value":90,"error":12.14,"goalMouth":98.25,"duration":0.227,"quality":0.65},{"key":"shot","distance":150,"value":60,"error":26.02,"goalMouth":71.25,"duration":0.605,"quality":0.65},{"key":"shot","distance":150,"value":90,"error":26.02,"goalMouth":71.25,"duration":0.423,"quality":0.65},{"key":"shot","distance":200,"value":60,"error":34.7,"goalMouth":50.25,"duration":0.804,"quality":0.65},{"key":"shot","distance":200,"value":90,"error":34.7,"goalMouth":50.25,"duration":0.563,"quality":0.65},{"key":"finishing","distance":70,"value":60,"error":17.5,"goalMouth":83.25,"duration":0.272,"quality":0.65},{"key":"finishing","distance":70,"value":90,"error":6.79,"goalMouth":100,"duration":0.264,"quality":0.65},{"key":"finishing","distance":150,"value":60,"error":37.51,"goalMouth":46,"duration":0.508,"quality":0.65},{"key":"finishing","distance":150,"value":90,"error":14.54,"goalMouth":89,"duration":0.492,"quality":0.65},{"key":"finishing","distance":200,"value":60,"error":50.01,"goalMouth":35,"duration":0.675,"quality":0.65},{"key":"finishing","distance":200,"value":90,"error":19.39,"goalMouth":78.75,"duration":0.654,"quality":0.65}],"after":[{"key":"shot","distance":70,"value":60,"error":12.14,"goalMouth":98.25,"duration":0.324,"quality":0.65},{"key":"shot","distance":70,"value":90,"error":12.14,"goalMouth":98.25,"duration":0.227,"quality":0.65},{"key":"shot","distance":150,"value":60,"error":29.7,"goalMouth":61.5,"duration":0.608,"quality":0.65},{"key":"shot","distance":150,"value":90,"error":22.35,"goalMouth":76.5,"duration":0.421,"quality":0.65},{"key":"shot","distance":200,"value":60,"error":42.05,"goalMouth":42.5,"duration":0.811,"quality":0.65},{"key":"shot","distance":200,"value":90,"error":27.35,"goalMouth":67,"duration":0.559,"quality":0.65},{"key":"finishing","distance":70,"value":60,"error":17.5,"goalMouth":83.25,"duration":0.272,"quality":0.65},{"key":"finishing","distance":70,"value":90,"error":6.79,"goalMouth":100,"duration":0.264,"quality":0.65},{"key":"finishing","distance":150,"value":60,"error":33.83,"goalMouth":51.75,"duration":0.504,"quality":0.65},{"key":"finishing","distance":150,"value":90,"error":18.22,"goalMouth":82.25,"duration":0.493,"quality":0.65},{"key":"finishing","distance":200,"value":60,"error":42.66,"goalMouth":42.25,"duration":0.668,"quality":0.65},{"key":"finishing","distance":200,"value":90,"error":26.74,"goalMouth":69.75,"duration":0.657,"quality":0.65}]}. Dört tam teknik maç: [{"key":"shot","flip":0,"goals":[0,3],"shots":[5,11],"finite":true,"elapsed":300},{"key":"shot","flip":1,"goals":[3,1],"shots":[16,10],"finite":true,"elapsed":300},{"key":"finishing","flip":0,"goals":[0,0],"shots":[12,10],"finite":true,"elapsed":300},{"key":"finishing","flip":1,"goals":[1,2],"shots":[8,9],"finite":true,"elapsed":300}]. Kullanıcı Şut 60/90 10 maç, ardından gerekirse bitiricilik tekrar, sonra pas testi. Ana oyun değişmedi.

## V12.01 kullanıcı testi — şut 60/90, 10 maç
Diğer özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 3/1/6; gol .90/1.30; şut 9.50/8.80; xG 1.22/.93; isabetli şut 3.80/3.40; şut isabeti 40.0/38.6%; gol/şut 9.5/14.8%; pas isabeti 82.4/81.8%; top 50.9/49.1%; karşı karşıya 2.00/.90; kontra şut 2.10/1.40; kurtarış 61.8/76.3%; enerji 71.66/71.98. V12.00 yüksek şut galibiyet 4→6, gol 1.00→1.30, gol/şut %9.9→14.8; farklı maç örnekleri ve pozisyon kalitesi nedeniyle nedensel sonuç çıkarılamaz. Sabit konum testinde uzak şut yön doğruluğu avantajı doğrulanmıştı. Şut geçici sabit; bitiricilik V12.01 sonrası tekrar doğrulanmalı. Sıradaki test Pas 60/90, 10 maç, mevcut V12.01; pas isabeti, pas sayısı, şut/xG ve pozisyon üretimi değerlendirilecek. İlk test ilerlemesi 3/16. Motor değiştirilmedi; ana oyun değişmedi.

## V12.01 kullanıcı testi — pas 60/90, 10 maç
Diğer özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 3/3/4; gol .70/1.00; şut 9.10/10.20; xG 1.00/1.24; isabetli şut 4.10/5.60; pas 115.00/120.30; pas isabeti 81.3/84.0%; top 49.8/50.2%; top kapma 3.10/3.00; çalım başarısı 51.4/47.7%; enerji 70.30/70.33%; karşı karşıya 1.80/2.00; kontra şut 1.30/1.40. Pas etkisi ilk taramada beklenen yönde; isabet farkı 2.7 yüzde puan, kesin denge kanıtı değil. Geçici sabitle, ileride mesafe ve baskıya göre kontrollü pas testi değerlendir. Sıradaki mevcut V12.01 ile Dripling 60/90 10 maç. İlk test ilerlemesi 4/16. Motor değiştirilmedi; ana oyun değişmedi.

## V12.01 kullanıcı testi — dripling 60/90, 10 maç
Diğer özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 4/3/3; gol 1.30/1.00; şut 9.60/9.50; xG 1.10/.99; isabetli şut 5.60/4.20; pas 117.60/113.90; pas isabeti 82.1/85.0%; top 49.3/50.7%; top kapma 2.40/2.90; çalım 6.20/9.50, başarılı 2.40/5.10, başarı 38.7/53.7%; enerji 71.48/71.46%; karşı karşıya 1.20/1.20; kontra şut 1.40/1.40. Yüksek dripling deneme ve başarı oranını artırıyor, başarılı çalımların pozisyon üretimine dönüşmesi henüz doğrulanmadı. Küçük örneklem; geçici sabitle, genel denge testinde yeniden değerlendir. Sıradaki mevcut V12.01 ile saha oyuncusu Savunma 60/90, 10 maç. İlk test ilerlemesi 5/16. Motor değiştirilmedi; ana oyun değişmedi.

## V12.01 kullanıcı testi — savunma 60/90, 10 maç
Diğer özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 2/2/6; gol 1.10/2.00; şut 9.00/11.20; xG .97/1.36; isabetli şut 4.90/6.20; pas 112.90/117.80; pas isabeti 81.0/84.6%; top 49.1/50.9%; top kapma 2.70/2.20; faul 5.50/5.20; çalım 7.50/7.20, başarılı 3.20/4.10, başarı 42.7/56.9%; hava topu 7.70/11.10; enerji 71.67/71.68%; karşı karşıya 1.40/2.40; kontra şut .80/1.70. 90 savunmalı takım daha az gol ve şut yedi, rakip xG ve rakip çalım başarısı düşük; ancak top kapma adedi daha az. Müdahale deneme sayısı ve fırsatları bilinmediğinden başarı oranı çıkarılamaz. Küçük örneklem; savunma geçici sabit, ileride müdahale deneme/başarı, pas kesme ve blok ölçümü değerlendir. Sıradaki mevcut V12.01 ile saha oyuncusu Fizik 60/90, 10 maç. İlk test ilerlemesi 6/16. Motor değiştirilmedi; ana oyun değişmedi.

## V12.01 kullanıcı testi — fizik 60/90, 10 maç
Diğer özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 1/3/6; gol .70/1.50; şut 7.30/12.40; xG .80/1.43; isabetli şut 3.50/5.80; pas 111.60/119.00; pas isabeti 80.6/83.7%; top 47.8/52.2%; top kapma 2.60/3.40; faul 5.10/5.20; çalım 8.10/7.10, başarılı 2.50/3.40, başarı 30.9/47.9%; hava topu 3.30/14.50; top saklama .60/.80; enerji 66.34/75.07%; karşı karşıya 1.30/2.20; kontra şut .80/2.80. 90 fizik hava topu adedi 4.39 kat, enerji farkı 8.73 yüzde puan. Tüm 10 saha oyuncusunda 30 puan fark olduğundan tek oyuncu etkisi veya kesin dengesizlik kanıtı değil. Kodda hava topu adayı fizik .50, pozisyon .30, savunma .20, rastgele ve topa mesafe; fizik ayrıca enerji tüketimini ve ikili mücadeleleri etkiler. V12.02 öneri: kontrollü aynı mesafe/pozisyon hava topu ve enerji tüketimi senaryolarıyla etkileri doğrula; gerekirse fizik katsayılarını dar kapsamlı yumuşat, 75 tabanı ve diğer özellikleri koru, yapay galibiyet bonusu yok. Sonra fizik 60/90 10 maç tekrar, ardından saha oyuncusu Pozisyon testi. İlk test ilerlemesi 7/16. Motor değiştirilmedi; ana oyun değişmedi.

## V12.02
Fizik 60/90 testinden sonra yalnız hava topu ve enerji tüketim etkileri yumuşatıldı. Hava topu fizik ağırlığı .50→.30, eksilen .20 sabit 75 referansına taşındı; pozisyon .30 ve savunma .20, mesafe ve rastgele faktör aynı. Enerji tüketimi fizik eğimi .009→.005; 75 tabanı aynı. Çalım, top saklama, müdahale, diğer özellikler, kaleci ve skor kuralları değişmedi. Kontrollü eşit mesafe/pozisyon tek rakip hava topu karşılaştırması (yalnız hesaplama, gerçek maç değil) ve enerji katsayıları: {"factors":[{"physical":60,"oldDrain":1.135,"newDrain":1.075,"oldAerial":67.5,"newAerial":70.5},{"physical":75,"oldDrain":1,"newDrain":1,"oldAerial":75,"newAerial":75},{"physical":90,"oldDrain":0.865,"newDrain":0.925,"oldAerial":82.5,"newAerial":79.5}],"oldWin":0.8293441358024691,"newWin":0.718479938271605}. İki eski ve iki yeni tam teknik maç, aynı RNG başlangıcı: [{"seed":2026,"before":{"goals":[1,2],"shots":[9,20],"aerial":[4,16],"energy":[67.55,75.92],"finite":true,"elapsed":300},"after":{"goals":[1,2],"shots":[7,14],"aerial":[4,16],"energy":[69.69,73.57],"finite":true,"elapsed":300}},{"seed":2027,"before":{"goals":[1,2],"shots":[7,16],"aerial":[2,22],"energy":[66.11,74.16],"finite":true,"elapsed":300},"after":{"goals":[1,3],"shots":[12,13],"aerial":[5,13],"energy":[70.02,74.81],"finite":true,"elapsed":300}}]. Küçük örnek ve değişen olay akışı kesin dengeyi kanıtlamaz. Kullanıcı fizik 60/90 10 maç tekrar; ardından saha oyuncusu Pozisyon. Ana oyun değişmedi.

## V12.02 kullanıcı testi — fizik 60/90, 10 maç tekrar
Diğer özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 1/4/5; gol .90/1.70; şut 9.40/11.80; xG 1.16/1.71; isabetli şut 5.20/5.90; pas 118.20/117.10; pas isabeti 82.6/82.7%; top 50.7/49.3%; top kapma 1.50/3.30; faul 5.00/4.90; çalım 8.70/8.30, başarılı 3.70/4.80, başarı 42.5/57.8%; hava topu 5.40/11.70; top saklama .30/.90; enerji 68.90/73.42%; karşı karşıya 2.30/2.80; kontra şut 2.20/2.00. V12.01 ile kıyas enerji farkı 8.73→4.52 yüzde puan, hava topu adedi farkı 11.20→6.30; fizik avantajı sürüyor. Küçük ve farklı maç örnekleri kesin nedensellik/denge kanıtı değil; geçici sabitle. Sıradaki mevcut V12.02 ile saha oyuncusu Pozisyon 60/90, 10 maç; kaleci Pozisyon değil. İlk test ilerlemesi 7/16. Motor değiştirilmedi; ana oyun değişmedi.

## V12.02 kullanıcı testi — saha oyuncusu pozisyon 60/90, 10 maç
Diğer özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 3/2/5; gol .90/1.30; şut 8.00/11.10; xG .86/1.24; isabetli şut 3.60/5.40; pas 110.40/123.70; pas isabeti 79.6/83.7%; top 47.9/52.1%; top kapma 2.40/2.30; faul 5.60/4.90; çalım 7.50/8.20, başarılı 3.60/3.30, başarı 48.0/40.2%; hava topu 4.40/13.40; top saklama .40/1.20; enerji 71.86/71.43%; karşı karşıya .90/2.00; kontra şut 1.20/2.00; ofsayt .20/.00. Pozisyon yüksek takım daha fazla şut/xG ve karşı karşıya üretti; hava topu adedi 3.05 kat, hareket ve doğrudan hava topu puanının birleşik etkisi ileride incelenmeli. 10 maç kesin denge kanıtı değil, geçici sabitle. Saha oyuncusu ilk tarama 8/8 tamamlandı, toplam 8/16. Sıradaki mevcut V12.02 ile Kaleci Refleks 60/90, 10 maç; kurtarış yüzdesi, rakip şut/isabet, rakip xG ve yenilen gol değerlendirilecek. Motor değiştirilmedi; ana oyun değişmedi.

## V12.02 kullanıcı testi — kaleci refleks 60/90, 10 maç
Diğer tüm özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 2/3/5; gol .80/1.10; şut 9.50/8.90; xG 1.23/.94; isabetli şut 5.00/4.50; kurtarış 3.40/4.20, oran 75.6/84.0%; tutma 16/24, sektirme 18/18, tutma oranı 47.1/57.1%; orta toplama 5/3 toplam; kaleci uzun pas 12/30 ve 11/32, kısa pas 22/24 ve 22/22. 90 refleksli kaleci daha fazla isabetli şut ve daha yüksek rakip xG ile karşılaşırken daha az gol yedi (1.10→.80), kurtarış oranı 8.4 yüzde puan yüksek. Küçük örneklem, şut koşulları eşleşmediğinden kesin etki büyüklüğü kanıtı değil. Refleks geçici sabit. İlk test ilerlemesi 9/16, kaleci 1/8. Sıradaki mevcut V12.02 ile Kaleci Pozisyon 60/90, 10 maç; saha oyuncusu Pozisyon değil. Motor değiştirilmedi; ana oyun değişmedi.

## V12.02 kullanıcı testi — saha oyuncusu pozisyon 60/90, 10 maç tekrar (11 Aralık)
Kullanıcı sıradaki kaleci Pozisyon yerine saha oyuncusu Pozisyon testini tekrar çalıştırdı. Diğer özellikler tam 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 3/2/5; gol .60/1.20; şut 8.20/11.00; xG .83/1.36; isabetli şut 3.60/5.10; pas 106.30/119.70; pas isabeti 78.4/83.1%; top 47.4/52.6%; top kapma 3.20/2.70; faul 7.00/5.10; çalım 8.20/9.30, başarılı 3.40/4.20, başarı 41.5/45.2%; hava topu 6.00/12.10; top saklama .60/.60; enerji 71.59/71.20%; karşı karşıya 1.10/1.60; kontra şut 1.60/2.90; ofsayt .20/.00. Önceki 10 maçla birleşik G/B/M 6/4/10; gol .75/1.25, şut 8.10/11.05, xG .845/1.30, hava topu 5.20/12.75. Hava topu etkisi yeniden genel dengede incelenmeli; 20 maç kesin denge kanıtı değil. Pozisyon geçici sabit, yeni özellik tamamlanmadı: toplam 9/16, kaleci 1/8. Sıradaki KALECİ Pozisyon 60/90, 10 maç (kaleci grubu seçilmeli, saha oyuncusu değil). Motor ve ana oyun değiştirilmedi.

## V12.02 kullanıcı testi — kaleci pozisyon 60/90, 10 maç (11 Aralık)
Diğer tüm özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 3/7/0; gol 1.50/.80; şut 10.60/9.80; xG 1.42/1.10; isabetli şut 5.90/4.20; pas 117.80/112.10; pas isabeti 83.6/82.0%; top 52.5/47.5%; top kapma 1.90/3.00; faul 6.40/5.60; çalım 10.10/8.40, başarılı 4.60/3.10, başarı 45.5/36.9%; hava topu 8.20/8.90; enerji 71.68/71.61%; karşı karşıya 2.30/1.30; kontra şut 1.70/1.90; kurtarış 3.40/4.40, oran 81.0/74.6%; tutma 22/28, sektirme 12/16, tutma oranı 64.7/63.6%; orta toplama 2/2; uzun pas 13/38 ve 15/37, kısa pas 31/31 ve 26/26. 90 pozisyonlu kaleci daha çok ve daha yüksek xG'li rakip şutuyla karşılaştı, daha düşük kurtarış oranı ve daha çok gol yedi. Kaynak kod incelendi: yatay hedef 210+(ball.x-210)*.25*rating(position), sınırlar 175–245; yüksek özellik daha fazla yana kayma yaratabilir, fakat olumsuz etki kanıtlanmadı. Orta dışı paslarda çıkış eşiği 32*rating(position); kurtarış başarısında .25 ağırlık ve güvenli çelmede pozisyon etkisi mevcut. 10 maç ve eşleşmeyen şut koşulları ters etkiyi kanıtlamaz. İlk tarama 10/16, kaleci 2/8; pozisyon doğrulaması açık. Sıradaki aynı V12.02 Kaleci Pozisyon 60/90 10 maç tekrar; ters sonuç sürerse kontrollü aynı açı/mesafe şut ve konum geometrisini incele, sonra kaleci Hava Topları. Motor ve ana oyun değiştirilmedi.

## V12.02 kullanıcı testi — kaleci pozisyon 60/90, 10 maç tekrar (11 Aralık)
Diğer tüm özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 6/0/4; gol 1.30/.90; şut 9.80/8.60; xG 1.15/.97; isabetli şut 5.00/3.70; pas 116.40/118.40; pas isabeti 83.4/81.6%; top 51/49%; top kapma 2.10/3.30; faul 5.20/5.20; çalım 8.40/8.90, başarılı 3.50/4.00; hava topu 8.60/8.10; enerji 71.27/71.09%; karşı karşıya 1.30/1.70; kontra şut 1.50/1.30; kurtarış 2.80/3.70, oran 75.7/74.0%; tutma 15/18, sektirme 13/19; orta toplama 3/2; uzun pas 9/27 ve 8/29; kısa pas 22/24 ve 33/34. Birleşik 20 maç G/B/M 9/7/4; yenilen gol .85/1.40, kurtarış 62/79 (%78.5) ve 81/109 (%74.3). Farklı şut koşulları ve küçük örneklem nedeniyle tek başına nedensellik kanıtı değil.

## V12.03 — kaleci pozisyon geometrisi
Açık oyundaki normal yatay hedef hesabı düzeltildi. Eski .25*rating(position) top tarafına kaymayı artırıyordu. Yeni keeperPositionX, kale merkezinden topa çizilen hattın hedef kaleci derinliğindeki x koordinatını geometrik referans alır; 75 nötr hedefi ve 175–245 sınırı korunur, yüksek özellik nötr hedeften geometrik referansa yaklaşır, düşük özellik daha fazla sapabilir. 25 sabit açı/mesafe ve iki saha tarafı kontrolünde eski formül 16 senaryoda 90 değerini 60'tan daha uzak konumlandırıyordu; yeni formülde 0, nötr 75 tümünde aynı ve ayna simetrisi doğru. Ortalama geometrik sapma 60/75/90 eski 9.05/10.96/12.86, yeni 14.40/10.96/7.30 saha birimi. Bu geometrik hesap testi, gerçek eşleştirilmiş şut kurtarış testi değil. İki seed (2026,2027) eski/yeni toplam dört tam headless maç 300 saniyeye ulaştı, konumlar sonlu; skorlar 60/90 eski 0-2,0-1; yeni 0-0,0-1 (taraf dönüşümlü). Küçük teknik test denge kanıtı değil. Şut takip, refleks, çeviklik, bire bir çıkış, ara top çıkış, çelme ve kurtarış olasılık katsayıları değişmedi; yapay skor bonusu yok. engine/app/test-worker/index cache sürümleri 12.03. İlk tarama 10/16, kaleci 2/8; kaleci pozisyon doğrulaması açık. Sıradaki V12.03 kaleci Pozisyon 60/90 10 maç, ardından hava topları. Ana Saha Patronu deposu/canlı oyun değişmedi; Pages yayını ve gerçek tarayıcı testi henüz doğrulanmadı.

## V12.03 kullanıcı testi — kaleci pozisyon 60/90, 10 maç tekrar (11 Aralık)
Ekran görüntüsünde sürüm başlığı görünmüyor; V12.03 bağlantısından sonra gönderildi. Diğer özellikler 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 6/1/3; gol 1.10/.90; şut 9.90/8.70; xG 1.21/.82; isabetli şut 4.50/3.80; pas 118.60/114.90; pas isabeti 83.6/83.2%; top 50.4/49.6%; top kapma 3.00/3.10; faul 4.50/6.10; çalım 7.10/7.10, başarılı 3.10/3.00; hava topu 8.70/8.20; enerji 71.92/71.89%; karşı karşıya 1.40/.80; kontra şut 1.10/1.40; kurtarış 2.90/3.40, oran 76.3/75.6%; tutma 18/14, sektirme 11/20; orta toplama 5/5; uzun pas 14/27 ve 20/29, kısa pas 30/31 ve 22/26. Galibiyet yine ters ancak kurtarış oranı farkı .7 puan, rakip şut koşulları eşit değil.
Kontrollü V12.03 gerçek engine.js step(.05) şut testi: 2 saha tarafı x 5 yatay başlangıç (110,160,210,260,310) x 3 derinlik (60,110,170) x 5 hedef (185,198,210,222,235) x 2 hız (230,310) x 4 seed = 1200 eşleşmiş senaryo/özellik, 3600 toplam. Diğer özellikler 75, kalite .42, kaleci yeni formülle başlangıç konumunda, diğer saha oyuncuları uzak, blok 0, tüm şutlar sonuçlandı ve konumlar sonlu. 60: 961 kurtarış/239 gol (%80.08); 75:1027/173 (%85.58); 90:1050/150 (%87.50). Derinlik 60:320/336/353, 110:315/344/347, 170:326/347/350 kurtarış (her biri 400). Kontrollü izole şutlar beklenen yönde, tam maç dengesi veya gerçekçi mutlak kurtarış oranı kanıtı değil. Pozisyon geçici sabit; genel güç ve maç dengesi aşamasında yeniden değerlendir. İlk tarama 10/16, kaleci 2/8. Sıradaki V12.03 Kaleci Hava Topları 60/90, 10 maç; orta toplama, hava topu ve rakip orta kaynaklı pozisyonlar. Motor kodu ve ana oyun değiştirilmedi.

## V12.03 kullanıcı testi — kaleci hava topları 60/90, 10 maç (11 Aralık)
Diğer özellikler 75, aynı 4-3-3 ve taktik, 5/5 taraf. G/B/M 5/2/3; gol 1.40/1.10; şut 10.50/10.00; xG 1.46/1.25; isabetli şut 6.70/4.50; pas 113.80/115.30; pas isabeti 83.8/82.6%; top 49.8/50.2%; top kapma 2.20/2.30; faul 5.40/5.50; çalım 7.20/8.70, başarılı 2.70/3.90; hava topu 9.10/9.20; enerji 71.38/71.31%; karşı karşıya 1.70/1.90; kontra şut 1.00/2.00; kurtarış 3.40/5.30, oran 75.6/79.1%; tutma 22/22, sektirme 12/31; orta toplama 6/5; uzun pas 12/33 ve 12/29, kısa pas 29/32 ve 24/24. Orta fırsatları ve koşulları bilinmiyor; 11 toplama küçük örneklem.
Kontrollü V12.03 engine.js step(.05) orta testi: 2 taraf x 2 kanat x 3 başlangıç derinliği (45,90,135) x 3 hedef x (180,210,240) x 4 hedef derinliği (20,35,50,65) x 2 uçuş süresi (.85,1.25) x 4 seed = 1152 eşleşmiş senaryo/özellik, 3456 toplam. Diğer özellikler 75, saha oyuncuları uzak, kaleci normal 75 pozisyon başlangıcında. Tüm uçuşlar sonuçlandı, konumlar sonlu. gkCrossClaims: 60=244 (%21.18), 75=407 (%35.33), 90=456 (%39.58); diğer kaleci top kazanımları 264/329/286, toplam doğrudan kaleci top kazanımı 508/736/742. Hedef derinlik 20:126/140/156, 35:118/133/153, 50:0/134/147, 65:0/0/0 (her biri 288). Özellik çıkış mesafesi ve toplama ihtimalinde beklenen yönde; izole test gerçek mücadeleli orta dengesi veya mutlak maç oranı kanıtı değil. Hava topları geçici sabit. İlk tarama 11/16, kaleci 3/8. Sıradaki V12.03 Kaleci Bire bir (oneOnOne) 60/90, 10 maç. Motor ve ana oyun değiştirilmedi.

## V12.03 kullanıcı testi — kaleci karşı karşıya 60/90, 10 maç (11 Aralık)
Diğer özellikler 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 6/2/2; gol 2.20/1.00; şut 10.30/8.50; xG 1.41/.76; isabetli şut 5.60/4.30; pas 115.50/109.60; pas isabeti 84.4/81.2%; top 50.9/49.1%; top kapma 2.80/2.60; faul 5.70/6.00; çalım 9.50/9.80, başarılı 4.40/4.50; hava topu 10.80/8.40; enerji 71.30/71.21%; karşı karşıya 2.00/1.00; kontra şut 1.70/1.00; kurtarış 3.30/3.40, oran 76.7/60.7%; tutma 14/20, sektirme 19/14; orta toplama 7/6; uzun pas 16/25 ve 11/31, kısa pas 23/25 ve 22/26. İlk tarama 12/16, kaleci 4/8. Maç örnekleminde rakip şut koşulları eşit değil.

## V12.04 — kaleci karşı karşıya çıkış güvenliği
İzole engine.js step(.05) şut testinde kaleciler mevcut çıkış hedeflerine yerleştirildi, diğer saha oyuncuları uzak, diğer özellikler 75, kalite .42; 2 taraf x 5 yatay başlangıç (125,165,210,255,295) x 3 kale derinliği (55,85,115) x 5 hedef (185,198,210,222,235) x 2 hız (230,310) x 4 seed = 1200 eşleşmiş senaryo/özellik. Eski kurtarış 60/75/90: 965/923/853; özellikle 55 derinlikte 335/286/210. Eski hedef çok yakın şutta kaleciyi topa fazla yaklaştırıyor. 22,25,30 saha birimi güvenli derinlik payları karşılaştırıldı; bu örneklemde hepsi aynı sonuç. En küçük 22 seçildi. Yeni keeperRushReach, eski hedefi topun kaleci tabanından ileriye doğru derinliği eksi 22 ile sınırlar; top gerideyse çıkış hedefi 0. Hedef sınırıdır, gerçek hareket anında fiziksel mesafe garantisi değil. Yeni hedefle kurtarış 977/987/997 (81.42/82.25/83.08%); yakın 55 derinlikte 347/350/354, 85 derinlikte 341/344/347, 115 derinlikte 289/293/296. Eski/yeni 7200 ana karşılaştırma şutu, ek alternatif pay testleri de yapıldı. İzole hedef başlangıcı gerçek maçtaki dinamik çıkışı, aşırtmaları ve mutlak kurtarış oranını kanıtlamaz. Diğer kaleci katsayıları, şut ve skor kuralları değişmedi. Kaynak JS parse başarılı; 705 çıkış sınırı kontrolü ve dört tam headless maç başarılı: [{"seed":2026,"flip":0,"before":{"elapsed":300,"goals":[1,2],"stats":[{"shots":12,"onTarget":6,"saves":7,"xg":0.850241943984829},{"shots":15,"onTarget":9,"saves":5,"xg":1.6317400847903198}],"finite":true},"after":{"elapsed":300,"goals":[1,2],"stats":[{"shots":12,"onTarget":6,"saves":7,"xg":0.850241943984829},{"shots":15,"onTarget":9,"saves":5,"xg":1.6317400847903198}],"finite":true}},{"seed":2027,"flip":1,"before":{"elapsed":300,"goals":[1,2],"stats":[{"shots":7,"onTarget":2,"saves":3,"xg":0.4793503013046066},{"shots":13,"onTarget":5,"saves":1,"xg":1.3309033988661205}],"finite":true},"after":{"elapsed":300,"goals":[1,2],"stats":[{"shots":7,"onTarget":2,"saves":3,"xg":0.4793503013046066},{"shots":13,"onTarget":5,"saves":1,"xg":1.3309033988661205}],"finite":true}}]. 12.04 cache sürümleri index/app/test-worker. Sıradaki V12.04 Kaleci Karşı karşıya 60/90 10 maç tekrar; ardından Top tutma. Ana oyun değişmedi; Pages yayını/tarayıcı testi bekleniyor.

## V12.04 kullanıcı testi — kaleci karşı karşıya 60/90, 10 maç tekrar (11 Aralık)
Diğer özellikler 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 3/2/5; gol .50/.70; şut 9.20/11.10; xG 1.09/1.34; isabetli şut 4.10/5.70; pas 119.90/119.40; pas isabeti 84.4/85.1%; top 48.4/51.6%; top kapma 2.90/3.90; faul 5.60/5.10; çalım 5.90/7.10, başarılı 1.80/3.00; hava topu 8.90/10.50; top saklama .20/.50; enerji 70.72/70.50%; karşı karşıya .90/1.20; kontra şut 2.20/2.10; ofsayt 0/0; kurtarış 5.00/3.60, oran 87.7/87.8%; tutma 26/21, sektirme 24/15; orta toplama 3/3; uzun pas 19/43 ve 15/37; kısa pas 27/30 ve 20/22. V12.03'e göre 90 özellikli takım galibiyeti 2→5, yenilen gol 2.20→.50, genel kurtarış oranı 60.7→87.8%. Farklı rastgele maç örneklemleri ve rakip şut koşulları nedeniyle nedensellik veya kesin denge kanıtı değil. Önceki eşleştirilmiş şut testleriyle birlikte karşı karşıya özelliği geçici sabitlendi. İlk tarama 12/16, kaleci 4/8. Sıradaki V12.04 Kaleci Top tutma (handling) 60/90, 10 maç; özellikle tutma/(tutma+sektirme) oranı. Motor kodu ve ana oyun değiştirilmedi. Ekranda URL v=12.04, sürüm başlığı görünmüyor.

## V12.04 kullanıcı testi — kaleci top tutma 60/90, 10 maç (11 Aralık)
Diğer özellikler 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 5/2/3; gol 1.20/1.00; şut 9.90/8.30; xG 1.28/.91; isabetli şut 5.10/4.40; pas 117.20/122.40; pas isabeti 84.8/82.4%; top 49/51%; top kapma 2.40/2.50; faul 5/5; çalım 7.60/7.10, başarılı 3.50/3.20; hava topu 9.10/9.50; top saklama .40/.50; enerji 70.54/70.54%; karşı karşıya 2.00/1.30; kontra şut 1.30/1.10; kurtarış 3.40/3.90, oran 77.3/76.5%; tutma 14/27, sektirme 20/12; tutma oranı 41.2/69.2%, fark 28 yüzde puan; orta toplama 3/8; uzun pas 13/25 ve 18/40, kısa pas 23/23 ve 29/32. Yüksek handling beklenen yönde daha yüksek tutma oranı; kurtarış oranı benzer. 10 maç küçük örneklem, maç galibiyeti özelliğin doğrudan ölçüsü değil. Geçici sabit. İlk tarama 13/16, kaleci 5/8. Sıradaki V12.04 Kaleci Uzun pas (longPass) 60/90, 10 maç; başarılı/deneme, isabet oranı ve pas seçimi. Motor ve ana oyun değiştirilmedi. Ekranda URL v=12.04, sürüm başlığı görünmüyor.

## V12.04 kullanıcı testi — kaleci uzun pas 60/90, 10 maç (11 Aralık)
Diğer özellikler 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 4/2/4; gol 1.00/1.30; şut 9.40/8.40; xG 1.18/1.11; isabetli şut 4.80/4.00; pas 113.80/119.00; pas isabeti 83.0/83.4%; top 50/50%; top kapma 2.80/3.40; faul 7.00/5.70; çalım 9.30/7.50, başarılı 3.80/2.70; hava topu 9.70/9.80; top saklama .70/.50; enerji 71.48/71.52%; karşı karşıya 1.80/1.50; kontra şut 1.90/1.20; kurtarış 2.70/3.80, oran 67.5/79.2%; tutma 14/20, sektirme 13/18; orta toplama 4/2; uzun pas 16/34 (%47.1) ve 10/26 (%38.5), kısa pas 20/20 ve 21/24. Kaynakta >145 saha birimi paslar longPass rating ile hata hesabına girer; keeperLong seçim olasılığı da longPass-shortPass farkına bağlı. Kontrollü pass()+step(.05) testi: iki taraf x 3 hedef x (90,210,330) x 3 ileri mesafe (180,240,300) x 5 seed x 2 markaj koşulu = 180 eşleştirilmiş senaryo/özellik, 540 toplam. Diğer özellikler 75; doğrudan pas komutu, uzun top uçuş süresi gerçek keeperLong gibi; tüm uçuşlar sonuçlandı, koordinatlar sonlu, her birinde tek uzun pas denemesi. Ortalama hedef sapması 60/75/90: 16.79/11.65/6.51 saha birimi, 90/60 yaklaşık %61.2 daha az. Markajsız nominal senaryoda kayıtlı tamamlanma 63/64/63 (90 deneme); yakın markajlı senaryoda 0/0/0 (90 deneme). Markaj senaryosu ayırt edici değil; mutlak oranlar gerçek maç koşulu değil, tamamlanma avantajı doğrulanmadı. Pas hata formülü beklenen yönde. Şimdilik uzun pas katsayıları korunacak, hedefe ulaşma/topu kazanma ve uzun pas istatistik kayıtları genel pas dengesi aşamasında incelenecek. İlk tarama 14/16, kaleci 6/8. Sıradaki V12.04 Kaleci Kısa pas (shortPass) 60/90, 10 maç. Motor ve ana oyun değiştirilmedi. Ekranda URL v=12.04, sürüm başlığı görünmüyor.

## V12.04 kullanıcı testi — kaleci kısa pas 60/90, 10 maç (11 Aralık)
Diğer özellikler 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 5/4/1; gol 1.20/.60; şut 10.70/8.10; xG 1.19/.83; isabetli şut 5.10/3.10; pas 115.70/118.20; pas isabeti 83.1/84.8%; top 49.1/50.9%; top kapma 4.80/2.80; faul 5.70/6.20; çalım 8.90/8.80, başarılı 4.40/3.40; hava topu 9.40/10.30; top saklama .70/.80; enerji 70.52/70.91%; karşı karşıya 1.60/.80; kontra şut 2.20/1.00; kurtarış 2.50/3.90, oran 80.6/76.5%; tutma 15/21, sektirme 10/18; orta toplama 1/7; uzun pas 12/26 ve 21/39; kısa pas 19/21 (%90.5) ve 25/28 (%89.3). Kontrollü mevcut engine.js pass()+step(.05) testi: iki taraf x 3 hedef yatay farkı (-55,0,55) x 3 ileri mesafe (45,75,115) x 5 seed x 2 baskı koşulu = 180 eşleşmiş senaryo/özellik, 540 toplam. Diğer özellikler 75, direkt kısa pas komutu, aut başlangıcı, baskılı durumda rakip başlangıçta kaleciden (18,23) birim uzak. Tüm uçuşlar sonuçlandı, koordinatlar sonlu ve her senaryoda tek kısa pas denemesi. Ortalama hedef sapması 60/75/90 baskısız 5.14/3.57/1.99, baskılı 5.16/3.58/2.00 saha birimi. Tamamlanma baskısız 86/90 her seviyede, baskılı 57/90 her seviyede. Pas hedef doğruluğu beklenen yönde, tamamlanma avantajı bu senaryolarda gözlenmedi; mutlak oranlar gerçek maç genellemesi değil. Kısa ve uzun pas tamamlanma etkisi genel pas dengesi aşamasında yeniden incelenecek; şimdilik katsayılar korunuyor. İlk tarama 15/16, kaleci 7/8. Sıradaki V12.04 Kaleci Çeviklik (agility) 60/90, 10 maç; hareket/şuta erişim ve kurtarış. Ardından takım gücü 50 maç ve açık doğrulama başlıkları. Motor kodu ve ana oyun değiştirilmedi. Ekranda URL v=12.04, sürüm başlığı görünmüyor.

## V12.04 kullanıcı testi — kaleci çeviklik 60/90, 10 maç (11 Aralık)
Diğer özellikler 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 3/5/2; gol 1.20/1.20; şut 11.10/8.00; xG 1.19/.88; isabetli şut 5.50/3.80; pas 112.20/116.70; pas isabeti 84.8/82.4%; top 50.4/49.6%; top kapma 3.40/2.30; faul 6.00/5.20; çalım 8.90/8.00, başarılı 3.80/3.20; hava topu 8.40/9.30; top saklama .60/.30; enerji 71.72/71.64%; karşı karşıya 1.50/1.40; kontra şut 2.30/1.10; ofsayt .20/0; kurtarış 2.60/4.30, oran 68.4/78.2%; tutma 16/25, sektirme 10/18; orta toplama 6/3; uzun pas 19/32 ve 16/41, kısa pas 16/16 ve 23/26. 90 çeviklikli kaleci daha fazla rakip isabetli şut ve xG ile karşılaşmasına rağmen aynı golü yedi, kurtarış oranı 9.8 yüzde puan yüksek. Kaynakta hareket hızı rating(agility), kurtarış erişiminde 12*rating(agility)+5*rating(reflex), animasyon süresi .85/rating(agility). Küçük ve eşleşmemiş maç örneklemi kesin denge kanıtı değil; çeviklik geçici sabit.
İlk özellik taraması 16/16 tamamlandı (saha 8/8, kaleci 8/8). Sıradaki: mevcut V12.04 Takım gücü testi 50 maç (75/75:20, 70/80:10, 65/85:10, 60/90:10; 4-3-3, eşit taktik ve dönüşümlü taraf). V11.98 referansıyla karşılaştır; özellikle 60/90 eski 0/0/10 ve 0/7.90 gol, 65/85 eski 0/0/10 ve 0/4.30, 70/80 eski 0/0/10 ve .40/2.60. Güç farkının doğal avantajı korunmalı; yapay skor/galibiyet bonusu yok. Açık işler: kaleci kısa/uzun pas tamamlanma etkisi, bitiricilik V12.01 sonrası tekrar, saha pozisyon hava topu etkisi, müdahale başarı ölçümü, 5-3-2/3-4-3 eşleşme ve genel taktik/maç dengesi; gerçek kadro ve ana oyuna entegrasyon ayrı kullanıcı onayıyla. Motor kodu ve ana oyun değiştirilmedi; ekran URL v=12.04, sürüm başlığı görünmüyor.
