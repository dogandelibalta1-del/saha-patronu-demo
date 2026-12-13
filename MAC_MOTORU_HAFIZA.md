# Saha Patronu — Maç motoru geliştirme hafızası
Güncel demo kod sürümü: V12.33 (3-4-3 stoper paylaşımı denendi, varsayılan motor korundu). Demo: https://dogandelibalta1-del.github.io/saha-patronu-demo/?v=12.33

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

## V12.04 kullanıcı testi — takım gücü 50 maç (11 Aralık)
4-3-3, aynı taktik, eşit taraf dağılımı. İlk/ikinci takım G/B/M adet; gol, şut, xG, top, pas isabeti, top kapma, çalım başarısı, kurtarış, enerji, karşı karşıya, kontra şut, faul:
75/75 (20): 9/5/6; 1.15/.60; 10.85/9.15; 1.29/1.01; 50.1/49.9%; 82.9/83.7%; 3.40/2.05; 52.7/39.9%; 86.8/77.7%; 71.67/71.94%; 2.05/1.25; 2.55/1.80; 6.15/5.20; maks fark 5; sık skorlar 0-0(5),2-0(3),0-1(3).
70/80 (10): 1/5/4; .50/1.20; 7.10/10.70; .76/1.20; 48.6/51.4%; 82.0/84.1%; 2.10/3.20; 39.5/47.9%; 71.4/84.4%; 70.50/72.32%; 1.10/1.90; 1.30/2.20; 7.60/5.60; maks fark 3; sık skorlar 0-0(3),0-2(2),1-1(2).
65/85 (10): 1/1/8; .60/2.40; 6.40/14.70; .74/1.70; 50.8/49.2%; 80.7/84.9%; 1.40/5.00; 33.3/54.1%; 68.8/79.3%; 69.64/73.52%; .60/3.40; .70/3.40; 6.50/5.60; maks fark 5; sık skorlar 0-3(2),0-2(2),1-1(1).
60/90 (10): 0/0/10; 0/5.50; 2.40/17.80; .27/2.35; 50.3/49.7%; 76.4/86.7%; 1.10/6.40; 26.6/60.2%; 50.0/100.0%; 68.97/74.59%; .20/5.20; .30/3.60; 6.30/6.50; maks fark 8; sık skorlar 0-5(4),0-4(3),0-8(2).
V11.98 referansına göre güçlü takım farklı güçte 30/30→22/30 galibiyet, 6 beraberlik ve 2 zayıf takım galibiyeti; 50 maç genel gol ortalaması 3.94→2.74. 60/90 güçlü gol 7.90→5.50, maks fark 12→8, fakat zayıf takım 0 gol ve 0 puan, şut farkı 2.4/17.8; güçlü gol/xG 5.50/2.35. Ayrı rastgele örneklemler kesin etki büyüklüğü veya taraf bias kanıtı değil. 30 puan farkı çok büyük ve 0/10 tek başına hata kanıtı değil; yapay skor zorlaması yok.
Kontrollü mevcut V12.04 engine.js pass(shot)+step(.05) eşleşmiş şut testi: iki taraf x 3 başlangıç x (130,210,290) x 3 derinlik (70,120,180) x 3 hedef (185,210,235) x 4 seed=216 senaryo/grup, toplam 1080. Şutçu shot/finishing birlikte ayarlandı, kalecinin 8 özelliği aynı grup değerinde, diğer saha özellikleri 75, saha oyuncuları uzak, kaleci normal pozisyon başlangıcında. Her uçuş sonuçlandı, koordinatlar sonlu. Şutçu/kaleci 60/60: 29 gol,65 kurtarış,94 isabet; 60/90:16,78,94; 75/75:27,98,125; 90/60:61,102,163; 90/90:29,134,163. Her grup xG toplamı 25.8455 çünkü mevcut xG formülü mesafe, açı ve baskıya dayalı; oyuncu/kaleci özellikleri dahil değil. Kontrollü şutlar gerçek maç mutlak oranı değildir. Şut/bitiricilik ve kaleci gücü ayrı ayrı ve birlikte gol dönüşümünü etkiliyor; 60/90 maçlarında pozisyon üretimi farkı da büyük. Şimdilik katsayılar değişmedi. Sıradaki V12.04 saha oyuncusu Bitiricilik 60/90 10 maç (V12.01 sonrası açık tekrar), ardından genel güç farkında şut üretimi ve pas/top kazanma ölçümleri, xG kalibrasyonu ve açık taktik eşleşmeleri. İlk özellik taraması 16/16; ilk genel güç kontrolü tamamlandı, denge henüz kesin değil. Ana oyun değişmedi. Ekranda URL v=12.04, sürüm başlığı görünmüyor.

## V12.04 kullanıcı testi — saha oyuncusu bitiricilik 60/90, 10 maç tekrar (11 Aralık)
Diğer özellikler 75, 4-3-3, aynı taktik, 5/5 taraf. G/B/M 1/4/5; gol 1.10/1.70; şut 10.00/10.00; xG .98/1.26; isabetli şut 5.00/5.70; şut isabeti 50/57%; gol/şut 11/17%; pas 111.20/118.50; pas isabeti 83.5/84.5%; top 47.9/52.1%; top kapma 2.80/2.80; faul 6.20/5.10; çalım 7.50/8.60, başarılı 2.90/3.20; hava topu 9.40/8.70; top saklama .60/.70; enerji 71.22/71.24%; karşı karşıya 1.10/1.60; kontra şut 1.60/.90; kurtarış 4.00/3.90, oran 70.2/78.0%; tutma 22/21, sektirme 18/18; orta toplama 3/7; uzun pas 14/33 ve 17/39; kısa pas 17/17 ve 23/25. V11.99 sonrası V12.00 ilk bitiricilik testi de G/B/M 1/4/5, gol 1.10/1.80, gol/şut 11.5/17.5% idi. V12.01 şut/bitiricilik ayrımından sonraki tekrar beklenen yönde; aynı şut sayısı fakat xG/pozisyon koşulları farklı ve örneklem küçük. Bitiricilik geçici sabit.
V12.04 altı teknik maçla 60/90 güç ayrıştırması (seed 2026/2027, taraf dönüşümlü, her grup iki maç, eşit taktik): tüm oyuncular normal rating±7 ile 60/90: skor 0-6,0-2; şut 3.5/17.5 ort., top kapma 1.5/7.0. Saha oyuncuları normal 60/90 ve iki kaleci tam 75: skor 0-2,0-2; şut 3/13 ort., top kapma 1/3.5, çalım 2/17 ve 12/17 toplam. Saha oyuncuları tam 75 ve yalnız kaleciler tam 60/90: skor 0-1,1-2; şut 11.5/7.5 ort. Tüm altı maç 300 saniye tamamlandı, koordinatlar sonlu. Geçici test override yalnız araç içinde; kaynak kod değişmedi. İki seed/grup kesin etki ayrıştırması değil, fakat saha gücü farkı eşit kalecilerle bile şut üretimine yansıyor. Kalecilerin tüm özellik etkisinin ayrıca değerlendirilmesi ve pas/top kapma fırsat oranları açık. Yapay galibiyet/skor bonusu ekleme.
Sıradaki mevcut V12.04 Üçlü savunma son kontrol (100 maç, 50/eşleşme: 5-3-2/3-4-3 ve 3-5-2/4-3-3); V11.97 ile karşılaştır. Güç farkı tanı ölçümleri ve kaleci pas tamamlanma etkisi açık, xG kalibrasyonu da bekliyor. İlk tarama 16/16, bitiricilik tekrar tamamlandı. Ana oyun ve motor kodu değiştirilmedi. URL v=12.04; sürüm başlığı ekran görüntüsünde görünmüyor.

## V12.04 kullanıcı testi — üçlü savunma son kontrol, 100 maç (11 Aralık)
Her eşleşme 50 maç, güç 75, aynı taktik, 25/25 taraf. G/B/M %, gol, şut, xG, top, pas isabeti, top kapma, açık oyun orta, ulaşan orta, karşı karşıya, kontra şut, açık yakalanma, enerji, rakip yarı saha merkez top süresi (ilk/ikinci):
5-3-2 / 3-4-3: 76/14/10; 2.04/.48; 14.48/6.12; 1.71/.63; 46.6/53.4%; 86.3/81.0%; 2.98/2.14; 4.28/6.12; 3.12/2.22; 4.08/.38; 3.24/.82; .36/1.56; 71.09/71.29%; 59.1/39.6%.
3-5-2 / 4-3-3: 36/36/28; 1.38/1.06; 10.60/9.76; 1.10/1.21; 49.3/50.7%; 84.8/84.6%; 3.00/2.82; 4.30/5.54; 1.94/3.88; 1.54/3.20; 2.16/1.78; 2.06/1.34; 71.17/71.81%; 58.0/44.9%.
V11.97 ile kıyas 5-3-2 galibiyet %78→76, 3-4-3 gol .48 sabit, sorun açık; 3-5-2 galibiyet %32→36, ancak rakip karşı karşıya 2.90→3.20, geçici sabit. Farklı rastgele örneklemler kesin nedensellik değil. Teknik olarak 3-4-3 stoper presine en fazla bir stoper ve ayrı yatay örtü hedefi denendi (6 aynı seed 2026–2031, taraf dönüşümlü; eski 5-3-2 G/B/M 5/0/1, yeni 6/0/0, rakip karşı karşıya toplamı 15→35); reddedildi. İkinci prototip yalnız 3-4-3 alan savunması stoper zonu .90 yerine top genişliğine göre .55–.77 (aynı altı seed: 5/0/1, rakip karşı karşıya 15, yeterli avantaj yok); reddedildi. Hiçbir aday engine.js'e yazılmadı. Hücum/merkez desteği ve farklı rakiplerde 3-4-3 performansı ayrıştırılmalı.

## V12.05 — 3-4-3 tanı testi, motor değişmedi
Mevcut runFormationMatrix'e 343Check modu ve test butonu eklendi: 3-4-3/4-3-3 ve 3-4-3/4-4-2, 20 maç/eşleşme, toplam 40, eşit güç 75, varsayılan eşit taktik, 10/10 taraf. Diğer testlerin 50 maç/eşleşme sayısı korunuyor; rapor taraf sayısı dinamik. App/worker/index cache sürümleri 12.05; engine.js ve render.js içerikleri değişmedi. JS parse ve sahte worker sonuçlarıyla yeni 40 maç çağrısı, eşit taraf raporu, sonuç eşleme, eski 100 maç modu ve rating/taktik geri yükleme kontrolü başarılı. Gerçek 40 maç ve Pages yayını doğrulanmadı. Sıradaki yeni test; sonuçlar 5-3-2 karşısındaki 50 maçla karşılaştırılacak. Küçük ön tarama, tek başına kesin denge değil. Ana oyun değişmedi.

## V12.05 kullanıcı testi — 3-4-3 farklı rakipler, 40 maç (11 Aralık)
Her eşleşme 20 maç, güç 75, varsayılan eşit taktik, 10/10 taraf. G/B/M %, gol, şut, xG, top, pas isabeti, top kapma, açık oyun orta, ulaşan orta, karşı karşıya, kontra şut, açık yakalanma, enerji, rakip yarı saha merkez top süresi:
3-4-3 / 4-3-3: 20/30/50; .90/1.30; 8.70/10.90; .95/1.39; 49.2/50.8%; 81.5/85.1%; 2.55/2.55; 5.20/6.25; 3.05/4.45; 1.35/3.60; 1.20/1.55; 1.50/.80; 72.04/71.77%; 40.8/47.8%.
3-4-3 / 4-4-2: 10/25/65; .95/1.80; 7.50/14.40; .73/1.59; 52.8/47.2%; 81.2/87.3%; 2.00/2.75; 6.60/3.35; 3.45/2.25; .65/3.90; 1.05/3.70; 1.45/1.00; 71.83/70.74%; 39.5/60.6%.
V12.04 5-3-2 karşısındaki 50 maç ile birleştirildiğinde 90 maç 11G/18B/61M; gol .68/1.82, şut 7.00/13.67, karşı karşıya .66/3.93. 3-4-3 üç rakibe karşı da geride, örneklemler farklı ve kesin oran değil. V12.05 yeni butonu gerçek tarayıcıda çalıştı.

## V12.06 — 3-4-3 iç koridor hücum adayı
Üç aday aynı 4 seed (2040–2043), 3-4-3/4-4-2, taraf dönüşümlü, güç 75 varsayılan taktikler ile karşılaştırıldı. Eski skorlar 0-1,0-1,1-0,0-3; şut toplamı 26/60, karşı karşıya 2/21. Aday 1 merkezi orta saha ileri bağlantısı ve gerideki desteği yakınlaştırma: 1-3,3-0,0-3,0-6; şut 24/76, karşı karşıya 2/26; reddedildi. Aday 2 orta saha geri dönüş örtüsü: 3-5,2-4,0-1,0-3; şut 32/62, karşı karşıya 4/19; reddedildi. Aday 3 yalnız 3-4-3 kanat forvetleri, style wide değil ve direction wings değilse x hedefi 85/335 yerine 135/285, ileri hedef 35 yerine 70; diğer adaylar uygulanmadı. Aynı 4 maç: 0-3,1-2,1-2,0-3; şut 40/52, karşı karşıya 5/11. Skorlar kötü, pozisyon dengesi daha iyi. Ek farklı seed 2050–2053: 5-3-2 karşısı eski 0-4,1-4 yeni 2-2,1-3; 4-3-3 karşısı eski 0-2,2-2 yeni 2-0,3-1. Birleşik 8 eşleşmiş maç eski 1G/1B/6M, yeni 2G/1B/5M; şut toplamı eski 52/111 yeni 80/97; karşı karşıya eski 6/44 yeni 11/24. Tüm teknik maçlar 300 saniye ve sonlu koordinat; rastgele akışlar davranış değişince ayrışır, küçük aday taraması kesin denge kanıtı değildir. Aday 3 geçici olarak engine.js'e uygulandı; sadece 3-4-3 açık oyun hücumundaki kanat forveti ilk hedefi değişti, geniş oyun ve kanat yönü eski kalır, diğer dizilişler ve skor/özellik katsayıları değişmedi. JS parse başarılı, app/index/worker cache 12.06. Sıradaki V12.06 3-4-3 farklı rakipler 40 maç tekrar; sonra gerekirse 100 üçlü savunma kontrolü. Tarayıcı yayını ve denge henüz doğrulanmadı. Ana oyun değişmedi.

## V12.06 kullanıcı testi — 3-4-3 farklı rakipler, 40 maç (11 Aralık)
Her eşleşme 20 maç, güç 75, varsayılan eşit taktik, 10/10 taraf. G/B/M %, gol, şut, xG, top, pas isabeti, top kapma, açık oyun orta, ulaşan orta, karşı karşıya, kontra şut, açık yakalanma, enerji, rakip yarı saha merkez top süresi:
3-4-3 / 4-3-3: 25/30/45; 1.20/1.30; 10.10/11.70; 1.07/1.42; 51.1/48.9%; 82.5/84.9%; 2.50/2.95; 5.35/5.35; 2.65/3.95; 1.80/3.70; 1.50/1.60; 1.85/.75; 70.95/70.99%; 44.9/49.4%.
3-4-3 / 4-4-2: 5/15/80; .75/2.40; 9.40/14.75; .97/1.63; 52.6/47.4%; 82.9/85.1%; 2.35/2.50; 5.10/3.55; 2.70/2.55; 1.35/4.55; 1.90/3.95; 1.35/1.80; 71.43/70.67%; 44.6/58.9%.
V12.05→12.06 toplam 40 maç: 6G/11B/23M→6G/9B/25M; şut 8.10→9.75, rakip şut 12.65→13.225, gol .925→.975, rakip gol 1.55→1.85. Hücum üretimi artmış fakat 4-4-2 sonuçları kötüleşmiş; farklı rastgele örneklemler nedensellik kanıtı değil. V12.06 geçici aday, henüz sabitlenmedi.
Ek prototip: yalnız topa yakın kanat forveti, rakip kaleye 240 saha biriminden yakınken içe girsin, ileri hedef 60 (iki kanat birden 70 yerine). Mevcut ve prototip eşleşmiş seed 2060–2063 (2 maç 4-4-2, 2 maç 4-3-3, taraf dönüşümlü) skor G/B/M mevcut 1/0/3, aday 2/2/0; bağımsız kontrol 2070–2075 (ikişer 4-4-2,4-3-3,5-3-2) mevcut 2/2/2, aday 1/0/5. Toplam 10 eşleşmiş maçta ikisi de 3/2/5, şut toplamı mevcut 90/127, aday 79/131; karşı karşıya mevcut 14/37, aday 8/43. Tüm 24 teknik maç (ilk 4 seed için V12.05 geri alınmış referans dahil) 300 saniyeye ulaştı, sonlu koordinat. Aday bağımsız kontrolde başarısız, uygulanmadı; skor/taktik bonusu yok. V12.06 engine.js aynen kaldı; 5-3-2 eşleşmesindeki gerçek test etkisi henüz ölçülmediğinden sürüm geçici tutuluyor. Sıradaki mevcut V12.06 Üçlü savunma son kontrol · 100 maç (5-3-2/3-4-3 ve 3-5-2/4-3-3, 50'şer), V12.04 ile karşılaştır; sonrasında gerekirse eşleşmiş seed ve konumsal tanı ölçümleri, adayın korunması/geri alınması kararı. Ana oyun değişmedi. URL v=12.06, sürüm başlığı görünmüyor.

## V12.06 kullanıcı testi — üçlü savunma son kontrol, 100 maç (11 Aralık)
Her eşleşme 50 maç, güç 75, eşit taktik, 25/25 taraf. G/B/M %, gol, şut, xG, top, pas isabeti, top kapma, açık oyun orta, ulaşan orta, karşı karşıya, kontra şut, açık yakalanma, enerji, rakip yarı saha merkez top süresi:
5-3-2 / 3-4-3: 68/24/8; 1.86/.54; 14.02/6.82; 1.54/.64; 46.4/53.6%; 85.0/81.4%; 2.62/2.20; 3.74/4.84; 2.56/1.46; 4.04/.36; 3.78/1.52; .64/2.14; 71.33/71.49%; 58.2/43.8%.
3-5-2 / 4-3-3: 30/38/32; 1.24/1.38; 10.26/9.88; 1.00/1.19; 49.4/50.6%; 84.7/84.3%; 2.06/3.04; 4.64/5.58; 2.40/3.80; 1.62/3.20; 1.78/1.58; 1.94/1.06; 71.05/71.79%; 57.9/44.7%.
3-4-3 üç rakip toplam 90 maç eski/yeni 11G/18B/61M → 10G/21B/59M; gol .678/1.822 → .733/1.856; şut 7.00/13.667 → 8.122/13.667; karşı karşıya .656/3.933 → .900/4.078. Aday hücum üretimini artırdı ancak kazanma ve savunma avantajı tutarlı değil; farklı rastgele örneklemler nedensellik kanıtı değil. 3-5-2 kontrolü makul, motor adayı o eşleşmeyi doğrudan değiştirmiyordu.

## V12.07 — geçici 3-4-3 adayını geri alma
V12.06 iç koridor kanat forveti değişikliği geri alındı. engine.js içeriğinin V12.05 aa1dea08c847457cfc669c7e075dbb11309adce7 commitindeki dosyayla birebir aynı olduğu kontrol edildi. V12.05 tanı butonu ve önceki oyuncu özelliği düzenlemeleri korunuyor. App/index/worker cache sürümü 12.07; JS parse başarılı. Yeni maç testi yapılmadı (motor referansla birebir aynı). Sıradaki 3-4-3 için rastgele katsayı denemeleri yerine konumsal tanı: topla hücumda merkez pas opsiyonları, top kaybı bölgesi, kayıp anında topun gerisindeki oyuncu sayısı ve rakip karşı karşıya pozisyonlarının kaynağı; kontrollü eşleşmiş seed ve farklı rakiplerle ölçüm. 3-4-3 henüz dengeli değil; 3-5-2 geçici sabit. Kaleci pas tamamlanma etkisi, takım gücü ve xG kalibrasyonu açık. Ana oyuna dokunulmadı, Pages yayını doğrulanmadı.

## V12.08 — konumsal tanı (3-4-3)
Yeni 30 maç butonu: 3-4-3 / 5-3-2, 4-3-3, 4-4-2, 10'ar maç, eşit güç 75 ve varsayılan taktik, 5/5 taraf. Aynı seed 12108+floor(i/2)*7919, her seed iki tarafta. Math.random yalnız özel maçın senkron yürütülmesi içinde değiştirilip finally ile geri yüklenir; normal test ve canlı oyun rastgeleliği aynı. Ölçümler yalnız spatialEnabled ile: .5 sn açık oyun saha oyuncusu topla sahipken merkezi (x140–280), ileri>=15, mesafe<=155, ofsaytsız, lane>=14, pressure>=18 pas seçenekleri; opsiyonsuz örnek oranı. Açık oyun previousTeam değişiminde yeni top sahibinin konumu ile kayıp üçte biri, merkez, kaybedenin kale tarafında kalan saha oyuncusu, <=4 oranı. Bu nokta tam ilk kayıp konumu olmayabilir. Karşı karşıya mevcut shot sayacı, duran top/kontra (mevcut 3 sn pencere)/diğer sınıfları; kesin neden değil. Motor kararları, hareketler, skor, özellik katsayıları değiştirilmedi. Worker ve ana iş parçacığı aynı özel spatialMatch kullanıyor; özel test her maç senkron, normal worker dinlenme ayarı diğer testlerde korunuyor, konumsal testte maçlar arası uygulanıyor. JS parse ve her rakibe bir maç ölçüm açık/kapalı aynı seed ile eski istatistikler/skor birebir aynı, bölge ve şut toplamları tutarlı: [{"rival":"5-3-2","i":0,"goals":[1,2],"samples":[107,86],"loss":[21,21],"one":[0,3]},{"rival":"4-3-3","i":1,"goals":[1,0],"samples":[93,102],"loss":[19,24],"one":[5,0]},{"rival":"4-4-2","i":0,"goals":[0,4],"samples":[97,81],"loss":[22,17],"one":[0,6]}]. Bu 6 teknik maç tarayıcı veya tam 30 maç testi değil. Sıradaki V12.08 3-4-3 konumsal analiz · 30 maç butonu, sonuçların incelenmesi; diğer testler ve ana oyun değişmedi. Pages yayını henüz doğrulanmadı.

## V12.08 kullanıcı testi — 3-4-3 konumsal analiz, 30 maç (11 Aralık)
Sabit seed 12108, eşleşme başına 10 maç, 5/5 taraf, güç 75, eşit varsayılan taktik. İlk değer 3-4-3, ikinci rakip. G/B/M; gol; şut; xG; merkez ileri pas opsiyonu; opsiyonsuz %; örnek; kayıp/maç; savunma/orta/hücum üçte birinde kayıp %; merkez kayıp %; kayıpta kale tarafında oyuncu; <=4 oyuncu %; karşı karşıya toplam/kontra/duran top/diğer:
5-3-2: 1/2/7; .80/2.30; 6.20/13.00; .53/1.44; .27/.25; 79.2/78.1%; 1033/905; 19.50/16.60; 8.2/4.2,27.7/23.5,64.1/72.3%; 70.3/75.9%; 7.96/8.73; 9.7/2.4%; .50/3.40, .10/.60, .10/.10, .30/2.70.
4-3-3: 3/1/6; 1.10/1.20; 9.60/9.30; .92/1.20; .26/.28; 78.7/78.2%; 1028/976; 17.60/17.60; 6.3/8.5,24.4/31.8,69.3/59.7%; 67.0/64.8%; 8.09/8.16; 9.7/4.5%; 1.00/3.50, .20/.20, 0/0, .80/3.30.
4-4-2: 2/1/7; 1.00/2.30; 8.00/13.20; .82/1.49; .24/.30; 80.8/77.0%; 1060/865; 17.90/15.20; 8.4/6.6,25.1/22.4,66.5/71.1%; 63.7/69.1%; 8.37/8.33; 6.7/6.6%; .90/5.00, .10/1.40, 0/0, .80/3.60.
Toplam 6G/4B/20M, karşı karşıya 24/119, rakibin 96'sı diğer, 22 kontra, 1 duran top. Diğer sınıf 3 sn kontra penceresi dışı demektir; mutlaka yerleşik savunma değildir. Merkez seçenekleri benzer derecede düşük; kayıpta ortalama yaklaşık sekiz oyuncu kale tarafında. Tanı modu gerçek tarayıcıda çalıştı.

## V12.09 — 3-4-3 merkez pası savunma örtüsü adayı
Araç içi 6 maçlık şut anı tanısı (seed 12108, her rakibe iki taraf): rakip diğer sınıf 22 karşı karşıya şut, tamamı x210±70 merkezde; 4'ünde kale tarafında stoper yok, 18'inde kale tarafındaki stoperlerin tümü şutçudan yatay >=40 uzak. Ortalama kale tarafında stoper 45/22=2.05, en yakın stoper mesafesi 50.35 saha birimi. Bu son tanı tanımlayıcıdır; mevcut karşı karşıya sınıflandırmasının kendisi dar koridoru ölçtüğünden tek başına neden kanıtı değil.
İki aday iki seed grubunda (12108 ve bağımsız 49027; her rakibe 2 taraf, toplam 12 eşleşmiş maç/aday, güç 75) denendi. Aday 1 topla rakibe karşı merkez stoperi kale hattına yaklaştırmak: rakip karşı karşıya 58→45, yenilen gol 21→26, G/B/M 1/3/8→1/2/9; skor dengesi iyileşmedi, reddedildi. Aday 2 (uygulanan) sadece 3-4-3 alan savunmasında açık oyun yerden pas uçuşunda hedef merkez x210±100 ve kale derinliği 25–235 iken, pasın alıcısı rakipse stoperlerden mevcut mesafe + rol yatay farkı*.18 ile uygun olanı seçip hedefin kale yönünde 18 saha birimi ötesine ağırlıklı (.78*position rating, .4–.95) konumlandırır. Diğer stoperlere özel değişiklik yok; şut, havadan pas, ofsayt, duran top, korner ve aktif tuzak hariç. Sadece hareket hedefi; top kazanma, hız, şut veya skor bonusu yok. Seed 12108 6 maç rakip karşı karşıya 32→16, rakip gol 11→5; bağımsız 49027 6 maç 26→15, rakip gol 10→11. Toplam 12 eşleşmiş maç rakip karşı karşıya 58→31, rakip şut 164→130, diğer karşı karşıya 37→24, rakip gol 21→16, 3-4-3 gol 6→6, G/B/M 1/3/8→1/6/5. Aday 2 küçük örneklemde iki grupta pozisyon metriği olumlu; bağımsız grupta gol kötüleşti. Kesin denge kanıtı değil. Aday geçici uygulandı, syntax parse başarılı; diğer dizilişlerin kendi davranışları, diğer oyuncu özellikleri ve tanı ölçüm kriterleri korunuyor. Cache app/index/worker 12.09. Sıradaki V12.09 3-4-3 konumsal analiz · 30 maç, aynı seed ile V12.08 kullanıcı raporuna karşılaştır. Ana oyun değişmedi. Pages yayını henüz doğrulanmadı.

## V12.09 kullanıcı testi — 3-4-3 konumsal analiz, 30 maç (11 Aralık)
Aynı seed 12108, güç 75, varsayılan taktik, 10 maç/rakip. İlk değer 3-4-3. G/B/M; gol; şut; xG; merkez seçenek; seçeneksiz %; örnek; kayıp/maç; savunma/orta/hücum kayıp %; merkez kayıp %; kale tarafı oyuncu; <=4 %; karşı karşıya toplam/kontra/duran/diğer:
5-3-2: 0/3/7; .30/1.60; 5.70/12.00; .57/1.35; .27/.28; 79.5/78.3%; 987/892; 19.10/15.90; 6.3/5.7,26.7/22.0,67.0/72.3%; 74.9/75.5%; 7.99/8.69; 9.4/3.1%; .40/3.30, 0/1.00, .20/.10, .20/2.20.
4-3-3: 1/4/5; .50/1.20; 8.50/9.10; 1.11/1.09; .26/.25; 79.5/79.1%; 1002/983; 18.70/17.80; 8.6/5.6,25.1/34.3,66.3/60.1%; 62.6/68.5%; 7.97/8.35; 9.1/2.8%; 1.70/3.30,.30/.50,.40/0,1.00/2.80.
4-4-2: 0/4/6; 1.00/2.10; 7.10/13.20; .77/1.44; .23/.27; 81.0/79.0%; 1019/926; 19.00/17.10; 10.0/8.8,30.5/19.9,59.5/71.3%; 74.7/69.0%; 8.29/8.30; 6.3/9.4%; .90/3.70,.20/.70,.20/.10,.50/2.90.
V12.08→12.09 toplam 6G/4B/20M→1G/11B/18M; gol 29/58→18/49; şut 238/355→213/343; xG 22.7/41.3→24.5/38.8; karşı karşıya 24/119→30/103; rakip diğer 96→79. Savunma göstergeleri iyileşti, galibiyet ve gol azaldı; yeni akış aynı seed olsa da maç içinde ayrışır. Aday kesinleşmedi. Bağımsız araç testi 24 maç çalıştırılırken süre sınırına takıldı; sonuç olarak kullanılamaz.
## V12.10 — bağımsız A/B testi
Yeni buton: 3-4-3 bağımsız A/B · 36 maç; 3 rakibe karşı 6 eski + 6 yeni, 18 eşleşmiş senaryo, yeni seed 83261, 3/3 taraf, güç 75. V12.09 hareket kuralı normalde açık; yalnız senkron spatialMatch çağrısı içinde kapatılabilir ve finally ile önceki değer geri yüklenir. Worker ve fallback seed/cover değerini alır. Eski V12.08 ve yeni V12.09 aynı motor üzerinden sadece aday koşulu açık/kapalı kıyaslanır. İlk 30 maç butonu seed 12108 ile korunuyor. JS parse ve sahte paralel sonuçlarla 6 çağrı, seed, eski/yeni anahtarları, rapor ve ayarların geri yüklenmesi kontrol edildi; tam gerçek maç A/B ve Pages yayını henüz doğrulanmadı. Sıradaki yeni bağımsız A/B testi. Ana oyun değişmedi; yeni oynanış katsayısı eklenmedi.

## V12.10 kullanıcı testi — bağımsız 3-4-3 A/B, 36 maç (11 Aralık)
Seed 83261, her rakip için 6 eski+6 yeni, 3/3 taraf, güç 75, eşit varsayılan taktik. G/B/M; toplam gol, şut, xG, karşı karşıya (ilk değer 3-4-3):
5-3-2 eski 0/0/6; 1/11; 32/72; 3.36/8.60; 1/25. Yeni 0/1/5; 2/12; 37/69; 3.82/9.02; 2/20.
4-3-3 eski 1/2/3; 4/6; 43/50; 4.97/6.17; 6/14. Yeni 5/1/0; 10/2; 57/54; 6.12/5.99; 11/16.
4-4-2 eski 1/0/5; 2/15; 38/82; 5.41/8.22; 5/23. Yeni 2/0/4; 6/11; 50/76; 4.49/7.84; 4/21.
Bağımsız 18'er maç eski→yeni 2G/2B/14M→7G/2B/9M; gol 7/32→18/25; şut 113/204→144/199; xG 13.74/22.99→14.43/22.85; karşı karşıya 12/62→17/57. Önceki 30'ar maç ile birlikte 48'er maç, eski→yeni 8G/6B/34M→8G/13B/27M; gol 36/90→36/74; şut 351/559→357/542; karşı karşıya 36/181→47/160; puan 30→37. Her iki kullanıcı test grubunda rakip gol ve karşı karşıya azaldı; 5-3-2 özelinde hâlâ sorunlu (yeni 16 maçta 0G/4B/12M). Savunma adayını geçici sabit tut, kesin denge değil; yeni A/B butonu gerçek tarayıcıda çalıştı. Seed aynı olsa da davranış değişince rastgele akış farklılaşır.
Ek araç içi 6 eşleşmiş maç (83261, her rakibe 2, taraf dönüşümlü) mevcut savunma açıkken, mevcut geride destek veren merkez orta saha kuralı korunarak diğer merkez orta sahaya uygun ileri pas opsiyonu arayan aday (dep>175, x merkez, ileri 20/45/70, ofsayt/koridor/baskı kontrolü) denendi. Mevcut 4G/0B/2M, gol 8/5, şut 58; aday 1G/1B/4M, gol 5/13, şut 49. Reddedildi, kaynak değişmedi. Aynı altı senaryoda mevcut 3-4-3 oyun anlayışını yalnız mind=-1 veya +1 yapıp rakibi dengeli tutarak ek 12 maç çalıştırıldı: defansif 2G/1B/3M, gol 6/6; ofansif 1G/2B/3M, gol 6/9; dengeli bu küçük alt örneklemde 4G/0B/2M. Bu 6 senaryo bağımsız doğrulama değildir, kesin taktik sıralaması çıkarılamaz. Şimdilik yeni diziliş katsayısı veya taktik bonusu ekleme. 3-4-3 genel dengesi açık kalır; bir sonraki çalışma genel pas tamamlanma ve kaleci kısa/uzun pas fırsat ölçümleri, sonra 3-4-3 hücum bağlantısı ve 5-3-2 eşleşmesini yeniden ele al. İlk özellik taraması 16/16; ana oyuna entegrasyon henüz yok. V12.10 motor ve arayüz değişmedi; bu commit yalnız günlüktür.

## V12.11 — genel pas ve kaleci pas tanısı
V12.10 sonrası kaynak incelendi. Pas özelliği hedef hatasını azaltıyor; kaleci kısa/uzun ayrımı dist>145 (yaklaşık 26 m). keeperLong özel uzun top seçimi ileri mesafe>130 ve fizik/baskı/ileri mesafe ile seçiliyor; eski genel uzun pas sayacı >=30 m olduğundan tanım aynı değil. Bu fark bir ölçüm ayrımı; şimdilik karar/oynanış değiştirilmedi. Uzun kaleci topunda hedef ve rakip marker uçuş hedefine yöneliyor, hava mücadelesi de tamamlanmayı etkiliyor. Önceki kontrollü testler hedef sapmasında olumlu, tamamlanmada ayırt edici değildi.
Yeni Pas analizi · 30 maç: saha pası, kaleci kısa pas, kaleci uzun pas ayrı 10 maç, 60/90, diğer tüm özellikler tam 75, varsayılan 4-3-3 ve eşit taktik, 5/5 taraf, seed 54117. Saha pası kısa/uzun tanıda da 145 eşiği (eski genel kısa/orta/uzun sayacı değiştirilmedi). auditLaunch uçuş hedefi ile sınırlanmış nominal hedef arasındaki sapma, mesafe, baskı (<30), açık hat (>=14); auditFinish ilk takım kontrolü, hedef/diğer takım arkadaşı, pas arası, hava kaybı, sahipsiz, dışarı, ofsayt, uzaklaştırma, varışta hedef oyuncuya mesafe. Sonuçlanmadı = deneme eksi çözülen; devre/maç sonu dahil. Doğrudan takım kontrolü sonraki sahipsiz top kazanımını saymaz; çapraz kafa şutu kontrol olarak sayılabilir, eski complete ile birebir aynı tanım değildir. Sınırlandırılmış hedef sapması tüm gerçek pas hatalarını tek başına ölçmez. Sadece tanı modunda etkin; normal maç kuralları ve 3-4-3 savunma adayı korundu. JS syntax parse; 3 grup için aynı seed ve aynı özelliklerle audit açık/kapalı 6 tam teknik maçta normal istatistik ve skor birebir aynı, deneme ve sonuç toplamları tutarlı: [{"key":"pass","i":0,"goals":[1,1],"attempts":[107,125],"gk":[[["gkLong",3,2],["gkShort",2,2]],[["gkLong",5,1],["gkShort",2,2]]]},{"key":"shortPass","i":1,"goals":[2,1],"attempts":[114,100],"gk":[[["gkShort",2,2],["gkLong",7,2]],[["gkLong",4,1],["gkShort",1,1]]]},{"key":"longPass","i":0,"goals":[1,0],"attempts":[111,119],"gk":[[["gkShort",3,3]],[["gkLong",5,2],["gkShort",5,4]]]}]. Tam 30 maç ve gerçek tarayıcı/worker raporu henüz doğrulanmadı. Sıradaki V12.11 Pas analizi · 30 maç. Ana oyun değişmedi.

## V12.11 kullanıcı testi — pas analizi, 30 maç (11 Aralık)
Seed 54117, her özellik 10 maç, 60/90, diğer özellikler tam 75, 4-3-3, eşit taktik, 5/5 taraf. Deneme, takım kontrolü, hedef/diğer oyuncu, hedef sapması, mesafe, varışta alıcı mesafesi, baskılı deneme ve başarı %, baskısız deneme ve başarı %, açık hat %, pas arası, hava kaybı, sahipsiz, dışarı, ofsayt, uzaklaştırma, sonuçlanmadı (60/90):
Saha kısa: 677/786, 598/698 (%88.3/88.8), 594/697 ve 4/1, 5.82/3.28, 85.79/81.94, 4.45/4.31, 236/249 (%83.9/83.5), 441/537 (%90.7/91.2), %94.2/94.8, 23/23, 0/4, 48/49, 2/2, 0/0, 4/5, 2/5.
Saha uzun: 378/394, 273/295 (%72.2/74.9), 270/292 ve 3/3, 12.10/6.29, 182.66/184.60, 1.20/.96, 128/149 (%80.5/76.5), 250/245 (%68.0/73.9), %78.6/77.9, 63/64, 15/15, 0/0, 0/0, 0/0, 25/19, 2/1.
Kaleci kısa: 21/17, 18/16 (%85.7/94.1), 18/16 ve 0/0, 3.22/1.52, 62.12/71.45, 1.49/.56, 0/1 (%0.0/100.0; sıfır deneme oranı tanımsız), 21/16 (%85.7/93.8), %95.2/100.0, 2/1, 0/0, 1/0, 0/0, 0/0, 0/0, 0/0.
Kaleci uzun: 32/37, 13/15 (%40.6/40.5), 13/15 ve 0/0, 11.31/4.70, 206.78/195.35, 1.36/2.04, 4/15 (%75.0/40.0), 28/22 (%35.7/40.9), %65.6/64.9, 17/20, 2/1, 0/0, 0/0, 0/0, 0/0, 0/1.
Saha pası ve kaleci kısa pası hedef doğruluğu ve genel tamamlanmada beklenen yönde; kısa pas tamamlanma etkisi küçük örneklemde olumlu, geçici korunuyor. Kaleci uzun pası hedef sapması %58.4 azalıyor ancak tamamlanma eşit. 69 denemede 37 pas arası, 3 hava kaybı, 1 sonuçlanmadı; baskı ve mesafe dağılımları farklı. Tarayıcı tanı modu çalıştı.
## V12.12 — kaleci uzun pas inişinde mücadele önceliği adayı
Eski uçuş kuralında top alçaldığında pas arası kontrolü q=1 hava topu kontrolünden önce işliyor; hedef oyuncu da yakın olsa rakip doğrudan topu alabiliyor. Araç içi 4 maç (54117 ilk 4, uzun pas 60/90): 11 uzun kaleci pas arası olayının 8'i iniş hedefinden <=20 birimde, 8'inde hedef oyuncu topa <25 birimde; bu iki alt kümenin kesişimi ayrıca kaydedilmedi. Ortalama uçuş oranı 7.769/11=.706; erken müdahaleler de var. Aday: yalnız kaleci uzun havadan pasında, ofsayt yok, uçuş q>=.85, top hedef inişinden <=20, hedef oyuncu topa <25 iken normal pas arası atlanır; mevcut q=1 hava topu mücadelesi aynı fizik/pozisyon/rastgelelik kurallarıyla çözülür. Erken ve hedef oyuncunun yetişmediği müdahale, diğer paslar ve şutlar korunur. Bu kural mevcut motorun iniş modeline sınırlı geçici yaklaşımdır; gerçekçi mutlak oran veya fizik doğrulaması değil.
Araç içi 8 eşleşmiş senaryo (54117 ve 67121, 4'er maç, 2/2 taraf, 60/90 kaleci uzun pas, diğer özellikler 75) eski/yeni 16 tam teknik maç. Seed 54117: eski 60 4/8 tamamlanma, 4 pas arası, 0 hava kaybı; 90 6/14, 7 pas arası, 0 hava kaybı, 1 sonuçlanmadı. Yeni 60 8/10, 1 pas arası, 1 hava kaybı; 90 7/11, 1 pas arası, 3 hava kaybı. Seed 67121: eski 60 5/10, 4 pas arası, 1 hava kaybı; 90 6/9, 3 pas arası, 0 hava kaybı. Yeni 60 9/14, 1 pas arası, 3 hava kaybı, 1 sonuçlanmadı; 90 5/7, 0 pas arası, 2 hava kaybı. Toplam eski 21/41 (%51.2), 18 pas arası, 1 hava kaybı, 1 sonuçlanmadı; yeni 29/42 (%69.0), 3 pas arası, 9 hava kaybı, 1 sonuçlanmadı. Yeni 60 17/24, 90 12/18; özellik tamamlanma avantajı henüz doğrulanmadı. İlk seed önceki raporla örtüşüyor, ikinci bağımsız; davranış değişince maç rastgele akışı ayrışır. Aday geçici uygulanıp JS syntax doğrulandı; puan/başarı bonusu, pas isabet katsayısı, hava topu puanı veya diğer pas kuralları değiştirilmedi. App/index/worker cache 12.12. Sıradaki aynı seed ile V12.12 Pas analizi · 30 maç; kaleci uzun pas başarısı, pas arası, hava kaybı, saha/kısa pas regresyonu ve 60/90 ayrımını değerlendir. Tam tarayıcı testi ve Pages yayını bekliyor. Ana oyun değişmedi.

## V12.12 kullanıcı testi — pas analizi tekrar, 30 maç (11 Aralık)
Seed 54117, her özellik 10 maç, 60/90, diğer özellikler tam 75, 4-3-3, eşit taktik, 5/5 taraf. Deneme, takım kontrolü, hedef/diğer oyuncu, hedef sapması, mesafe, varışta alıcı mesafesi, baskılı deneme ve başarı %, baskısız deneme ve başarı %, açık hat %, pas arası, hava kaybı, sahipsiz, dışarı, ofsayt, uzaklaştırma, sonuçlanmadı (60/90):
Saha kısa: 717/741, 645/652 (%90.0/88.0), 643/651 ve 2/1, 5.71/3.20, 85.04/81.20, 4.32/4.54, 244/237 (%86.1/81.4), 473/504 (%92.0/91.1), %93.4/94.6, 26/30, 2/2, 35/53, 1/0, 0/0, 5/3, 3/1.
Saha uzun: 367/396, 274/294 (%74.7/74.2), 272/292 ve 2/2, 11.89/6.12, 184.15/184.82, 1.01/.84, 110/148 (%81.8/80.4), 257/248 (%71.6/70.6), %83.1/76.5, 56/54, 17/17, 0/0, 0/0, 0/0, 18/29, 2/2.
Kaleci kısa: 21/21, 20/21 (%95.2/100), 20/21 ve 0/0, 3.71/1.27, 66.68/65.45, .83/.71, 1/0 (%100/tanımsız), 20/21 (%95/100), %95.2/95.2, 1/0, 0/0, 0/0, 0/0, 0/0, 0/0, 0/0.
Kaleci uzun: 28/31, 22/20 (%78.6/64.5), 21/19 ve 1/1, 10.10/4.85, 192.34/203.19, 1.78/1.79, 11/11 (%72.7/72.7), 17/20 (%82.4/60), %78.6/58.1, 2/3, 4/8, 0/0, 0/0, 0/0, 0/0, 0/0.
V12.11→12.12 kaleci uzun birleşik kontrol 28/69 (%40.6)→42/59 (%71.2), pas arası 37→5, hava kaybı 3→12. V12.12'nin iniş mücadelesi adayı amaçlanan mekanizmaya yansıyor; genel oran henüz kalibre edilmiş gerçekçilik hedefi değil. Aynı seed olsa da oyun akışı ayrışıyor, denemeler eşleşmiş tekil paslar değil. Saha kısa/uzun birleşik oranları ciddi düşüş göstermedi, fakat 60/90 tamamlanma farkı ters; hedef sapması yine beklenen yönde. Kaleci kısa pası iki tarayıcı taramasında da olumlu; küçük örneklem. Kaleci uzun 90 daha kapalı hat ve daha uzun mesafe örnekleriyle karşılaştı; 60/90 başarı etkisi ham maç oranından çıkarılamaz.
Ek kontrollü V12.12 pass()+step(.05) gerçek uçuş testi, her kaleci özelliği 60/75/90 için aynı koşullar: iki taraf x üç yatay hedef (130,210,290) x iki ileri mesafe (180,260) x dört markaj yatay farkı (-35,-15,+15,+35; rakip alıcının 12 birim ilerisinde) x dört seed =192 senaryo/özellik, 576 toplam. Diğer özellikler 75; doğrudan pas komutu, aut başlangıcı, özel keeperLong uçuş süresi ve marker, diğer saha oyuncuları uzak; tüm uçuşlar sonuçlandı, koordinatlar sonlu, tek uzun pas denemesi. Tamamlanma 111/192 (%57.8),111/192 (%57.8),120/192 (%62.5); ortalama hedef sapması 14.48/10.05/5.61; pas arası 0/0/0, hava kaybı 81/81/72. Yüksek özellik aynı kontrollü senaryolarda küçük olumlu fark gösterdi, ancak genel monoton tamamlanma etkisi veya gerçek maç dengesi kesin değil. Hedef ve marker gerçek iniş noktasına yöneldiği için hedef hata farkı büyük ölçüde telafi edilebiliyor; ileride reaksiyon ve konum ölçümü gerekebilir. V12.12 iniş mücadelesi geçici sabit, pas katsayıları korunuyor. Saha pası tamamlanma etkisi ve kaleci uzun pası seçim/reaksiyon etkisi açık doğrulama olarak kalır. Sıradaki genel xG/şut kalibrasyonu: şut mesafesi, açı, baskı ve oyuncu/kaleci gücüne göre gerçek gol ile beklenen golün karşılaştırılması; xG yalnız istatistik, yapay skor hedefi değil. Motor/arayüz/ana oyun değiştirilmedi; bu commit yalnız günlük.

## V12.13 — şut / xG kalibrasyon tanısı (11 Aralık)
V12.12 kaynakta mevcut xG mesafe (metre), kale açısı ve en yakın rakip mesafesine dayalı; penaltı .76, direkt frikik ayrı formül. Bitiricilik/şut ve kaleci özellikleri doğrudan xG hesabında yok, fakat gerçek uçuş ve kurtarışta var. V12.13 formül ve oynanış değişmedi. Yeni Şut / xG analizi · 30 maç: 75/75,70/80,60/90 10'ar, normal güç±7 özellik dağılımı, 4-3-3, eşit varsayılan taktik, 5/5 taraf, seed 61317. Şut başında mevcut xG, mesafe, açı, baskı (<30 saha birimi), şut türü, bitiricilik, şut özelliği ve rakip kaleci refleks/pozisyon/karşı karşıya ağırlıklı bileşeni kaydedilir. Uçuş sonucunda gol/kurtarış/blok/direk/aut ayrılır; devre/maç sonunda kesilen şut sonuçlanmadı. Rapor takım gücü ve mesafe (0–10/10–20/20–30/30+m), açı, baskı, tür, xG olasılık aralığı, bitiricilik ve kaleci bileşeni grupları; tüm şut xG toplamı, sonuçlananlarda gerçek ve tahmini yüzde, Brier ortalama karesel hata. Grup çakışmaları ve güç/mesafe karışması nedeniyle tek başına nedensel etki veya bağımsız kalibrasyon kanıtı değil. Diğer oyun sınıfı kontra/penaltı/direkt frikik dışı; her zaman açık oyun değil. Yalnız tanı açıkken etkin, worker/fallback bayrağı finally ile geri yüklenir. JS parse; üç güç grubunda audit açık/kapalı 6 teknik tam maç, mevcut skor/istatistikler birebir eşit, tüm şut/goal/xG/onTarget/blok ve kategori toplamları doğrulandı: [{"ratings":["75","75"],"goals":[2,1],"shots":[8,12],"xg":[0.7979678465367772,1.8691592576235736],"resolved":[8,12]},{"ratings":["70","80"],"goals":[3,1],"shots":[14,6],"xg":[1.5435982382324096,0.6794744573275234],"resolved":[14,6]},{"ratings":["60","90"],"goals":[0,2],"shots":[6,11],"xg":[0.49060288567615257,0.8373651832922498],"resolved":[6,11]}]. Sahte worker rapor testi 3x10 çağrı, seed ve audit bayrağı, sıfır şut grubu, sonuç raporu, ayar geri yükleme başarılı. Gerçek tarayıcı ve tam 30 maç henüz doğrulanmadı. App/index/worker cache 12.13. Sıradaki yeni buton, sonra gözlenen sapmanın ayrı seed ile doğrulanması ve gerekirse sadece xG istatistik kalibrasyonu; şut mekaniği değişikliği ayrı ölçümle. V12.12 pas ve 3-4-3 savunma adayları korunuyor, ana oyun değişmedi.

## V12.13 kullanıcı testi — şut/xG analizi 30 maç (11 Aralık)
Seed 61317, 4-3-3, aynı taktik, 5/5 taraf. Şut/gol/xG/kurtarış/blok/direk/aut/sonuçlanmadı:
75/75: iki takım ayrı ayrı 88/9/9.89/30/23/6/20/0. Aynı seed ve eşit güç nedeniyle eşleşmiş taraf çiftleri birbirini yansıtıyor; 10 maç bağımsız 10 örnek değil.
70/80: 67/6/6.62/20/15/7/19/0 ve 120/17/14.28/36/23/13/31/0.
60/90: 30/0/2.44/7/7/6/10/0 ve 157/47/18.15/50/20/13/26/1.
Genel 550/88/61.27/173/111/51/126/1; sonuçlanan 549, Brier .1329, gol %16.0, tahmin %11.1. Mesafe: 0-10m 19/12/4.81 (1 sonuçlanmadı, %66.7/%25.3); 10-20 216/42/34.42; 20-30 289/34/21.12; 30+ 26/0/.91. Açı dar 64/5/3.14, orta 448/67/44.44, geniş 38/16/13.69. Baskılı 316/54/30.15, baskısız 234/34/31.12. Tür: diğer oyun 347/56/34.11, kontra 93/25/12.65, direkt frikik 102/5/8.43, penaltı 8/2/6.08 (5 kurtarış, 1 direk). Eski tahmin aralıkları %0-5 64/2/2.53; 5-15 384/52/33.25; 15-30 87/26/17.14; 30+ 15/8/8.34. Bitiricilik <70 82/5/9.78, 70-79 203/22/23.32, 80+ 265/61/28.17. Rakip kaleci bileşeni <70 213/54/24.53, 70-79 273/32/30.97, 80+ 64/2/5.77. Gruplar karışık, nedensellik değil. Eşit güçte tahmin yakın, büyük güç farkında sistematik sapma şüphesi; penaltı ve direk sıklığı ayrı kontrollü inceleme gerektiriyor. Tarayıcı modu çalıştı.
## V12.14 — bağımsız xG tahmin adayı
Canlı xG formülü, gol ve tüm uçuş kararları aynen. Yalnız tanıda mevcut xG odds değerini exp(.035*(şutçu bileşeni - rakip kaleci bileşeni)) ile çarpan aday. Şutçu bileşeni mevcut mesafeye göre shotRangeWeight ile bitiricilik/şut karışımı; rakip kaleci refleks .45, pozisyon .25, karşı karşıya .30. Penaltı ve direkt frikik değişmez. .035 katsayısı V12.13 gözlemi sonrası seçilmiş muhafazakâr deneysel değer, fit edilmiş veya gerçek futbola kalibre edilmiş değil; kabul için ayrı veri gerekli. Yeni buton Bağımsız xG A/B · 30 maç, 75/75,70/80,60/90 10'ar, 5/5 taraf, seed 90741+i*7919 (her eşleşme içinde farklı başlangıç; aynı seed dizisi güç grupları arasında paylaşılır). Eski ve aday aynı gerçekleşen şutlara tahmin yapar; sonuçlanan şutların xG, gol ve Brier karşılaştırılır. Önceki Şut/xG butonu seed 61317 ve eski raporu korur. Her iki tahmin için kesilen şutlar hariç. JS parse, iki tam maçın audit açık/kapalı karşılaştırması (4 teknik maç) skor/normal istatistikler birebir eşit, aday sınırları, yön ve penaltı sabitliği, sahte worker ile iki buton çağrıları ve ayarların geri yüklenmesi kontrol edildi: [{"ratings":["75","75"],"goals":[0,0],"metrics":[{"n":7,"xg":0.702989562919425,"candidate":0.823007079842478,"brier":0.08141586513737709,"cbrier":0.11531117267922245},{"n":7,"xg":0.7118463690715926,"candidate":0.6936851836676484,"brier":0.12451059188642088,"cbrier":0.11534980077360601}]},{"ratings":["60","90"],"goals":[0,0],"metrics":[{"n":13,"xg":1.3193864056602354,"candidate":2.5850072300399116,"brier":0.18930023793248127,"cbrier":0.7286181896152372},{"n":2,"xg":0.1665288016275971,"candidate":0.06979452570695793,"brier":0.013905056775366036,"cbrier":0.0024688262555448417}]}]. Tam bağımsız 30 maç ve Pages yayını doğrulanmadı. Sıradaki yeni A/B butonu, adayın Brier ve güç gruplarında kalibrasyonu; penaltı ve direk mekaniği ayrı kontrollü test, şimdilik skor değişikliği yok. Ana oyun değişmedi.

## V12.14 kullanıcı testi — bağımsız xG A/B, 30 maç (11 Aralık)
Seed 90741+i*7919, güç grubu başına 10 maç, 5/5 taraf, 4-3-3 eşit taktik. Sonuçlanan şut/gol/eski xG/aday xG/eski Brier/aday Brier/sonuçlanmadı:
75/75 ilk 94/10/10.52/10.75/.0868/.0879/0; ikinci 99/8/11.49/10.93/.0797/.0794/1.
70/80 ilk 67/4/6.95/5.26/.0578/.0542/0; ikinci 135/22/17.04/20.84/.1442/.1447/0.
60/90 ilk 40/3/5.77/3.64/.0473/.0540/0; ikinci 150/46/16.24/33.46/.2368/.1939/0.
Genel 585 sonuçlanan +1 kesilen şut, 93 gol, eski/aday xG 68.01/84.88, Brier .1313/.1206. Toplam gol tahmininin mutlak farkı 24.99→8.12 (%67.5 azalma), Brier %8.1 azalma. Altı takım grubunun beşinde toplam gol tahmini yakınlaştı, fakat bazı grup Brier değerleri kötüleşti. Güç 90 hâlâ eksik tahmin ediliyor.
Tür: diğer oyun 403/66/41.87/55.44/.1358/.1194/1; kontra 85/16/11.96/15.26/.1468/.1512/0; direkt frikik 87/7/6.58/6.58/.0675/.0675/0; penaltı 10/4/7.60/7.60/.3696/.3696/0.
Eski tahmin aralıkları %0-5: 76/3/3.02/3.66/.0378/.0356; %5-15: 389/59/33.64/45.18/.1296/.1166 (1 kesilen); %15-30:94/20/18.34/22.05/.1684/.1543; %30+:26/11/13.00/13.99/.2952/.3063. Ekran URL 12.14, yeni A/B tarayıcıda çalıştı. Küçük bağımsız örneklem, gerçek futbol kalibrasyonu veya her alt grup için kesin kanıt değil.
## V12.15 — güç uyarlamalı xG istatistiği geçici kabul
V12.14 aday formülü (.035 odds katsayısı) değişmeden stats.xg ve openXg hesabına bağlandı. Penaltı .76 ve direkt frikik tahmini değişmedi. Şut, blok, kurtarış, direk, hareket, skor ve oyuncu güç katsayılarına dokunulmadı. Eski şut tanı raporu eski referans xG'yi göstermeye devam eder ve açıklaması güncellendi; A/B raporu iki tahmini korur, toplam doğrulama yeni canlı xG üzerinden yapılır. Kaynakta xG yalnız istatistik ve devre kaydı için kullanılıyor. JS parse ve aynı seed ile üç güç grubunda 6 teknik maç (3 eski/3 yeni); xg,openXg,halfXg dışında tüm skor/istatistikler birebir eşit, yeni xG aday toplamına eşit: [{"ratings":["75","75"],"goals":[0,0],"old":[0.702989562919425,0.7118463690715926],"new":[0.823007079842478,0.6936851836676484]},{"ratings":["60","90"],"goals":[0,0],"old":[1.3193864056602354,0.1665288016275971],"new":[2.5850072300399116,0.06979452570695793]},{"ratings":["70","80"],"goals":[0,2],"old":[0.7666876706174998,1.846980506901688],"new":[0.5808955512498645,2.062758137978884]}]. App/index/worker cache 12.15. Ana oyun değişmedi; Pages yayını doğrulanmadı. Sıradaki kontrollü penaltı ve direk testi: iki kullanıcı taramasında penaltı toplam 6/18 gol, .76 tahmine karşı; örneklem küçük, mekanik değiştirmeden önce eşit özellikli ve farklı şutçu/kaleci güçlerinde sabit senaryolar, gol/kurtarış/direk/aut ayrımı. Direk sıklığı ve 0–10 m şutlar ayrıca açık. 3-4-3 ve pas tamamlanma dengesi açık işler olarak korunuyor.

## V12.16 — kontrollü penaltı denemeleri ve geçici düzenleme (11 Aralık)
V12.15 penaltı award→step→pass→step gerçek uçuşu, tam enerji, saha özellikleri 75, yalnız vuran bitiriciliği ve rakip kalecinin 8 özelliği değişken, taraf dönüşümlü. 100 vuruş/grup, seed (imul(i+1,2654435761)^seed)>>>0. Eski motor üç seed (368919,606891,753967) toplam 300/grup; gol/kurtarış/direk/aut (blok 0): 60/75 89/164/29/18; 75/75 93/188/17/2; 90/75 89/207/4/0; 75/60 128/153/17/2; 75/90 56/225/17/2. İlk aday yalnız hedefi köşeye çekme ve bitiricilik sapması (ilk seed 75/75 41 gol), ardından rastgele kaleci yönü (49 gol), sonraki aday penaltıya özel direk toleransı ve yanlış yöne uzanma sınırı (ilk iki seed 57 ve 54 gol). Son aday: penaltı hedefi merkezden 24–31 birim sol/sağ; hata 8-(bitiricilik-75)*.48, 3–24 sınırı ve enerji; kaleci şut hedefini takip etmek yerine bağımsız rastgele sol/sağ hamle hedefi 22–36 birim, kale çizgisi; hedef merkezden >8 birimse yanlış yöne hamlede erişim .35, doğru yönde normal; direk toleransı 4 yerine 1.2, kaleci kontrol aralığı buna uygun. İlk prototiplerde ortak aim ifadesi genel olarak değiştirilmişti; kontrollü penaltı sonuçlarını etkilemez, yayın öncesi yalnız iki penaltı çağrısıyla sınırlandı; frikik/kafa vuruşu korundu. Diğer şutların davranışı ve direk toleransı aynen, xG penaltı .76 ve V12.15 güç uyarlamalı xG aynı. Yapay gol/sonuç bonusu yok. Parametreler deneysel ve gerçek futbol mutlak oranı kalibre edilmiş değil.
Son aday üç seed toplam 300/grup: 60/75 157/70/21/52; 75/75 205/72/15/8; 90/75 211/89/0/0; 75/60 245/32/15/8; 75/90 161/116/15/8. İlk iki seed geliştirme, üçüncü ayrı kontrol: eski/yeni 75/75 gol 30→74/100; 60/75 33→57, 90/75 30→73, 75/60 45→84, 75/90 22→58. Toplam eski/yeni 1500'er kontrollü vuruş; bitiricilik yönü düzeliyor, kaleci gücü etkili, eşit 75 gol %31→%68.3. 90 bitiricilikli grubun hiç direk/aut yapmaması sınırlı hata aralığından kaynaklanabilecek açık gerçekçilik sorunu; .76 xG'ye zorla eşitlenmedi.
Yeni Penaltı analizi · 300 vuruş butonu, 5 grup×60, 30/30 taraf, seed 801051, engine controlledPenalty gerçek akışı; rastgele üreteç ve ölçüm bayrakları finally ile geri yüklenir. Teknik 300 vuruş sonucu: {"60/75":{"goal":38,"save":10,"post":4,"miss":8,"block":0},"75/75":{"goal":45,"save":11,"post":4,"miss":0,"block":0},"90/75":{"goal":47,"save":13,"post":0,"miss":0,"block":0},"75/60":{"goal":53,"save":3,"post":4,"miss":0,"block":0},"75/90":{"goal":36,"save":20,"post":4,"miss":0,"block":0}}. Syntax parse ve normal maç kontrolü: [{"i":0,"penalties":0,"old":[0,0],"new":[0,0],"equal":true},{"i":1,"penalties":1,"old":[4,1],"new":[2,4],"equal":false}]. Penaltı olmayan aynı seed maçta tüm istatistikler eşit; penaltı varsa akış ayrışabilir. Tarayıcı butonu ve Pages yayını henüz doğrulanmadı. Sıradaki V12.16 Penaltı analizi · 300 vuruş, ardından normal maçlarda penaltı sıklığı/sonuç, 0–10m şut ve normal direk geometrisi. Ana oyun değişmedi.

## V12.16 kullanıcı testi — penaltı analizi 300 vuruş (11 Aralık)
Seed 801051, 60 vuruş/grup, 30/30 taraf, tam enerji, diğer saha özellikleri 75. Gol/kurtarış/direk/aut/blok: 60/75 38/10/4/8/0; 75/75 45/11/4/0/0; 90/75 47/13/0/0/0; 75/60 53/3/4/0/0; 75/90 36/20/4/0/0. Araç içi V12.16 son 300 sonucu ile birebir aynı; tarayıcı yayını ve test butonu doğrulandı. Aynı seed tekrar olduğu için bağımsız örneklem sayılmaz. Bitiricilik ve kaleci gücü yönü doğru; 90 bitiricilikte sınırlı sapma nedeniyle direk/aut geometrik olarak oluşmuyor.
## V12.17 — penaltıda nadir büyük vuruş hatası
Yalnız penaltı hedef sapması: mevcut tek rastgele sayı u∈[-1,1] kullanılır; |u|≤.94 için işaret*error*|u|/.94, dış %6 için mevcut error ile max(18,error) arasında doğrusal kuyruk. Ek RNG çağrısı yok; şut hedefi, kaleci hamlesi, direk sınırı, normal şut, frikik, kafa vuruşu, xG .76 değişmedi. Bu deneysel kuyruk gerçek dünya verisine kalibre edilmiş değil; yüksek özellikli oyuncuda da nadir isabetsiz vuruşa imkan sağlar.
Eski/yeni 300'er vuruş/grup, iki seed (801051 ve ayrı 1067897), toplam 6000 kontrollü vuruş. İlk seed eski→yeni gol/kurtarış/direk/aut: 60/75 169/54/24/53→164/54/23/59; 75/75 219/58/20/3→211/57/20/12; 90/75 231/69/0/0→228/67/1/4; 75/60 255/22/20/3→246/22/20/12; 75/90 175/102/20/3→170/98/20/12. İkinci seed: 60/75 154/66/24/56→150/66/22/62; 75/75 201/74/22/3→192/74/23/11; 90/75 213/87/0/0→210/84/2/4; 75/60 252/23/22/3→242/24/23/11; 75/90 147/128/22/3→145/121/23/11. Birleşik 90/75 eski 444/600 gol, 0 direk/aut; yeni 438/600 gol, 3 direk, 8 aut. 75/75 420→403 gol/600; 60/75 323→314; 75/60 507→488; 75/90 322→315. Beklenen özellik yönleri korunuyor; eşit güçte gol oranı biraz azalıyor. Bu değişiklik geçici olarak uygulanır.
Eski buton yerine Penaltı son kontrol · 600 vuruş, 120/grup, yeni seed 1334173, 60/60 taraf. Teknik sonuç: {"60/75":{"goal":72,"save":18,"post":9,"miss":21,"block":0},"75/75":{"goal":86,"save":23,"post":5,"miss":6,"block":0},"90/75":{"goal":84,"save":31,"post":0,"miss":5,"block":0},"75/60":{"goal":101,"save":8,"post":5,"miss":6,"block":0},"75/90":{"goal":67,"save":42,"post":5,"miss":6,"block":0}}. JS parse ve 90741 seed 0 penaltısız eski/yeni tam maç tüm istatistikleri aynı ([0,0]). Bu tek regresyon maçı geniş güvence değil. Tarayıcı 600 vuruş henüz doğrulanmadı. Sonraki iş normal şut direk geometrisi ve 0–10m şut kalibrasyonu, gerçek maçta penaltı sıklığı/sonuç; ana oyun değişmedi.

## V12.17 kullanıcı testi — penaltı son kontrol 600 vuruş (11 Aralık)
Seed 1334173, 120/grup, 60/60 taraf, tam enerji; gol/kurtarış/direk/aut/blok: 60/75 72/18/9/21/0; 75/75 86/23/5/6/0; 90/75 84/31/0/5/0; 75/60 101/8/5/6/0; 75/90 67/42/5/6/0. Araç içi aynı 600 ile birebir eşleşti, gerçek tarayıcı doğrulandı. Aynı seed tekrar bağımsız örnek sayılmaz. Önceki iki seed 600/grup ve bu yeni seed 120/grup birlikte (aynı V12.17 adayında 720/grup, tekrar sayılmadı): gol 60/75 386/720 (%53.6); 75/75 489/720 (%67.9); 90/75 522/720 (%72.5); 75/60 589/720 (%81.8); 75/90 382/720 (%53.1). Son 120 örnekte 90 bitiricilik 75'ten iki gol geride, birleşik örnekte beklenen yön var; 90/75 birleşik direk 3, aut 13. V12.17 penaltı adayı geçici sabit, yeni katsayı eklenmedi; .76 xG gerçek maçta ayrıca kalibre edilecek, tam enerji senaryoları normal maçla eşdeğer değil.
## V12.18 — normal şutlarda ortak direk geometrisi
Kaynakta aynı kale x174/246 olmasına rağmen normal şutlarda direk toleransı 4, penaltıda 1.2 saha birimiydi. Kaleci kontrol aralığı normalde 178–242, penaltıda 175.2–244.8. Yeni aday tüm şutlarda 1.2 ve 175.2–244.8 kullanır. Şut hedefi, sapma, kaleci erişim/başarı katsayısı, blok, pas, xG ve penaltı hesapları değişmedi. Ortak geometri normal şut, frikik ve kafa şutlarını kapsar. Kale genişliği ve saha metre dönüşümünün gerçek dünya geometrisiyle uyumu ayrıca açık; bu değişiklik fiziksel kalibrasyon iddiası değil.
Kontrollü pass→step testi: 2 taraf × 3 yatay şut noktası (150,210,270) × 3 kale çizgisi derinliği (45,90,145 birim) × 20 seed =360/sürüm/seed grubu; tüm özellikler 75, kaleci başlangıç kale çizgisinden 8 birim, diğer oyuncular uzak, açık oyun doğrudan şut komutu. İki seed grubu 32197,98321, 720 eşleşmiş senaryo, 1440 uçuş. Gol/kurtarış/direk/aut/blok eski→yeni: seed 32197, derinlik 45:30/48/26/16/0→36/51/8/25/0; 90:21/47/18/34/0→26/48/7/39/0; 145:15/49/11/45/0→16/51/3/50/0. Seed 98321:45:28/44/24/24/0→33/44/8/35/0; 90:13/48/16/43/0→19/49/3/49/0; 145:7/49/10/54/0→8/51/4/57/0. Birleşik 114/285/105/216/0→138/294/33/255/0, direk %14.6→%4.6. Kontrollü seçilmiş pozisyon oranı gerçek maç hedefi değil.
Ek 4 eski/4 yeni tam maç, seed 67831, 75/75 iki maç, 60/90 iki maç, validation farklı i, penaltı yok: normal şut/gol/kurtarış/direk/aut/blok eski 79/18/23/9/16/13, yeni 71/14/23/3/18/13. Akış farklılaşır, 4 maç skor dengesi kanıtı değil. V12.18 geçici uygulanır. JS parse ve eski/yeni 100 eşleşmiş penaltı senaryosu (200 vuruş) sonuçları birebir eşit (100 karşılaştırma). App/index/worker cache 12.18. Sıradaki mevcut Şut / xG analizi · 30 maç, tüm normal şut direk, gol, kurtarış, mesafe ve penaltı sonucu incelenecek; V12.13 referansıyla karşılaştırma birden fazla değişiklik içerir (penaltı da değişmiş, rapor eski xG referansı), doğrudan nedensellik değil. Gerekirse ayrı maç A/B ve 0–10m kontrollü bitiricilik testi. Ana oyun değişmedi, Pages yayını doğrulanmadı.

## V12.18 kullanıcı testi — şut/xG analizi 30 maç (11 Aralık)
Seed 61317, 4-3-3, eşit taktik, 5/5 taraf. Şut/gol/eski referans xG/kurtarış/blok/direk/aut/sonuçlanmadı:
75/75 her takım 83/10/10.15/27/20/3/23/0. 70/80: 65/7/6.17/18/20/3/17/0 ve 104/16/11.58/31/20/2/34/1. 60/90:22/0/1.75/8/4/1/9/0 ve 158/51/17.69/47/19/4/37/0.
Genel 515/94/57.49/158/103/16/143/1, eski xG Brier .1399. Mesafe 0–10m 15/9/3.66 (5 kurtarış,1 direk), 10–20m 216/55/34.49, 20–30m 255/30/18.28 (1 kesilen), 30+m 29/0/1.07. Açı dar 60/4/2.85, orta 421/74/41.42, geniş 34/16/13.22. Baskılı 307/49/28.65, baskısız 208/45/28.84. Tür: diğer oyun 329/63/32.10, kontra 75/17/9.84, direkt frikik 101/6/7.96, penaltı 10/8/7.60 (2 kurtarış). Eski tahmin aralıkları %0–5 63/2/2.52, %5–15 360/54/31.19, %15–30 76/27/14.19, %30+ 16/11/9.59. Bitiricilik <70 70/6/7.88,70–79 179/29/21.79,80+ 266/59/27.83. Kaleci bileşeni <70 211/60/22.49,70–79 250/30/30.15,80+ 54/4/4.85.
V12.13→12.18 550→515 şut,88→94 gol,51→16 direk (%9.27→3.11); penaltı hariç 50/542→16/505 (%9.23→3.17). Birden çok mekanik değişti, aynı seed olsa da akış ayrışır; tek nedensellik çıkarılmaz. Penaltı 8/10 olumlu küçük örnek, .76 xG korunur. V12.18 direk adayı geçici sabit, tarayıcı çalıştı. Bu raporun 57.49 xG'si eski formül, V12.15 canlı xG değil; gerçek canlı tahmin sapması bu rapordan çıkarılamaz.
## V12.19 — yakın şut tanısı ve canlı xG raporu
V12.18 ile 900 kontrollü yakın şut: 5 özellik grubu×180, her grup 2 taraf×3 yatay nokta 185/210/235×2 kale çizgisi derinliği 25/45×15 seed (imul(i,2654435761)^0xa5e18). Tüm şutlar gerçek pass→step, 0–10m, diğer saha özellikleri 75, şut özelliği 75, kaleci başlangıç çizgiden 8 birim, diğer oyuncular uzak. Gol/kurtarış/direk/aut ve eski/canlı xG: 60/75 36/96/8/40,87.44/64.53; 75/75 59/88/14/19,87.44/87.44; 90/75 75/88/9/8,87.44/110.68; 75/60 75/72/14/19,87.44/110.68; 75/90 38/109/14/19,87.44/64.53. Blok yok, tüm şutlar sonuçlandı, sonlu koordinatlar. Bitiricilik ve kaleci yönü olumlu; bu sabit pozisyonlarda iki xG formülü de yüksek tahmin veriyor, maç raporunun 0–10m grubundaki düşük eski tahminin tersi. Seçili pozisyonlar gerçek maç dağılımını temsil etmiyor; şut mekaniği ve xG katsayısını bu veriye göre değiştirmeme kararı.
V12.19 sadece rapor: ana şut raporunda eski/canlı xG toplamları, sonuçlananlarda iki tahmin yüzdesi ve genel Brier; bağımsız A/B raporuna mesafe grupları, aday etiketi canlı olarak değiştirildi. Her iki testin seed, senaryo ve hesapları aynı, engine.js hiç değiştirilmedi. JS parse ve iki sahte worker raporu, canlı xG tutarlılık kontrolü, sıfır grup, ayar geri yükleme kontrolü başarılı. Gerçek tarayıcı raporu henüz doğrulanmadı. Sıradaki Bağımsız xG A/B · 30 maç (90741+i*7919, V12.14'ten farklı motor ancak aynı seed referansı), özellikle canlı xG ve mesafe grupları; gerçek maç penaltısı/şut dengesi takip, 3-4-3 ve pas doğrulaması açık. Ana oyun değişmedi.

## V12.19 kullanıcı testi — bağımsız xG A/B 30 maç (11 Aralık)
Seed 90741+i*7919, güç grubu başına 10, 5/5 taraf, eşit 4-3-3. Sonuçlanan şut/gol/eski xG/canlı xG/eski Brier/canlı Brier/kesilen:
75/75: 94/16/10.09/10.33/.1321/.1321/1 ve 78/12/9.20/9.00/.1328/.1323/0.
70/80: 67/7/7.71/6.06/.1015/.0998/0 ve 110/18/12.92/15.93/.1399/.1362/0.
60/90: 43/1/3.97/2.13/.0217/.0225/0 ve 140/39/14.11/28.93/.2259/.1978/0.
Genel 532 sonuçlanan+1 kesilen, 93 gol, 58.00/72.38 xG, .1457/.1373 Brier (%5.8 düşüş). Toplam tahmin farkı 35→20.62. Tür diğer oyun 375/69/36.38/46.69/.1568/.1435; kontra 67/13/9.12/13.20/.1692/.1776; direkt frikik 82/6/6.41/6.41/.0652/.0652 (1 kesilen); penaltı 8/5/6.08/6.08/.2526/.2526. Mesafe 0–10 20/7/4.87/5.93/.2732/.2290; 10–20 213/47/32.63/40.02/.1752/.1690; 20–30 277/39/19.71/25.56/.1253/.1171 (1 kesilen); 30+ 22/0/.80/.87/.0014/.0020. Eski olasılık aralığı 0–5 68/10/2.71/3.48/.1358/.1308; 5–15 378/62/33.07/42.85/.1402/.1284 (1 kesilen); 15–30 68/14/12.95/16.04/.1686/.1684; 30+ 18/7/9.27/10.01/.2127/.2322. Tarayıcı raporu doğrulandı. Canlı xG genel olarak daha iyi, normal şutlarda hâlâ eksik tahmin. V12.14 ile aynı seed dizisi, mekanik değiştiğinden yeni bağımsız seed doğrulaması gerekir; önceki yakın kontrollü şutlarda xG yüksek tahmin verdiği için yakın şutlar değiştirilmez. Penaltı son iki maç taraması 13/18 gol, .76 sabit korunur.
## V12.20 — deneysel orta mesafe xG kalibrasyon tanısı
Yalnız tanı hesabı: tür 'open' (penaltı/direkt frikik/kontra dışı), 10≤mesafe<30 metre ise canlı olasılık p'nin odds'u ×1.35, yani 1.35p/(1+.35p). Diğer mesafeler ve şut türleri aynı. 1.35 gözlem sonrası seçilen deneysel ılımlı katsayıdır; tür/mesafe ortak dağılımı kullanıcı raporunda ayrı verilmediğinden kesin hedef veya fit değildir. Yeni buton xG kalibrasyon kontrolü · 30 maç, seed 385127+i*7919, üç güç grubu, aynı şutlara eski/canlı/aday; Brier ve mesafe/tür kırılımı. Önceki iki buton seed/raporlarını korur. Canlı xG, penaltı ve şut mekaniği değişmedi. JS parse, 2 eski+2 yeni tam teknik maç, skor ve audit dışındaki tüm istatistikler aynı, aday sınır ve değişmemesi gereken gruplar doğrulandı: [{"i":0,"ratings":["75","75"],"goals":[1,0],"stats":[{"n":10,"live":0.6797719540300985,"refined":0.8275788676766896,"liveBrier":0.9744318271624544,"refinedBrier":0.9675825798078025},{"n":14,"live":2.03642694616138,"refined":2.240049932721986,"liveBrier":0.7748680481422545,"refinedBrier":0.817654082366582}]},{"i":1,"ratings":["60","90"],"goals":[4,0],"stats":[{"n":13,"live":2.073801272237627,"refined":2.5266435575336055,"liveBrier":2.8112127805220286,"refinedBrier":2.5934191846733223},{"n":6,"live":0.23979684786198718,"refined":0.29269043927906374,"liveBrier":0.011906144082838285,"refinedBrier":0.01598280262689637}]}]. Üç sahte worker raporu ve ayar geri yükleme kontrolü başarılı. Tam 30 maç ve Pages yayını henüz doğrulanmadı. Sıradaki yeni buton; yalnız Brier ve kalibrasyon birlikte iyileşirse geçici kabul değerlendirilir, sonra 3-4-3 ve pas dengesi. Ana oyun değişmedi.

## V12.20 kullanıcı testi — xG kalibrasyon kontrolü 30 maç (11 Aralık)
Seed 385127+i*7919, 5/5 taraf, güç grubu başına 10, eşit 4-3-3. Sonuçlanan şut/gol/ilk xG/V12.15 xG/aday xG/ilk Brier/V12.15 Brier/aday Brier/kesilen:
75/75 89/9/8.68/8.60/10.26/.0864/.0888/.0902/1 ve 82/10/9.58/9.64/11.31/.1004/.0998/.0994/0.
70/80 68/7/8.08/6.45/7.43/.0874/.0866/.0861/0 ve 108/19/11.66/14.57/17.05/.1428/.1412/.1423/0.
60/90 40/1/4.77/3.14/3.41/.0250/.0184/.0190/0 ve 166/47/19.17/38.90/44.26/.2092/.1750/.1719/0.
Toplam 553 sonuçlanan+1 kesilen, 93 gol, 61.93/81.30/93.72 xG, Brier .1320/.1212/.1206. Tür diğer oyun 385/61/35.90/49.89/62.32/.1320/.1185/.1177; kontra 73/18/10.53/15.90/15.90/.1942/.1830/.1830 (1 kesilen); frikik 83/6/6.38/6.38/6.38/.0634/.0634/.0634; penaltı 12/8/9.12/9.12/9.12/.2309/.2309/.2309. Mesafe 0–10 20/8/5.61/8.16/8.16/.2745/.2201/.2201; 10–20 214/53/34.69/44.10/50.33/.1817/.1676/.1680; 20–30 297/32/20.84/28.25/34.44/.0964/.0899/.0886 (1 kesilen); 30+ 22/0/.79/.79/.79/.0014/.0014/.0014. Eski olasılık grupları 0–5 65/2/2.60/3.03/3.64/.0301/.0298/.0299; 5–15 408/61/35.04/48.77/58.79/.1286/.1187/.1172 (1 kesilen); 15–30 56/18/11.00/15.04/16.77/.2353/.2171/.2208; 30+ 24/12/13.30/14.46/14.53/.2262/.1872/.1905. Tarayıcı raporu çalıştı. Toplam tahmin iyileşti, Brier yalnız %0.5 iyileşti; bazı alt gruplar kötüleşti.
Ek bağımsız teknik kontrol seed 702137+i*7919, 4 maç/güç grubu, 2/2 taraf; aynı V12.20 motor, aynı gerçekleşen şutlara V12.15 ve aday. 75/75: 76 şut,9 gol,7.51375/8.88556 xG, toplam kare hata 7.76505/7.69362. 70/80:82/11/10.57584/12.29275,7.40580/7.46118. 60/90:68/17/14.44538/16.53731,8.77044/8.50345. Toplam 226 şut,37 gol,32.53498/37.71563 xG, Brier .10593/.10468. 70/80 grubu kötüleşti; genel toplam ve Brier iki ayrı test grubunda iyileşti. Geçici kabul, gerçek futbol kalibrasyonu veya tüm taktik/genel güçler için kesinlik değil.
## V12.21 — orta mesafe xG istatistiği geçici kabul
V12.20 refinedXg adayı aynen stats.xg/openXg üzerinden canlı istatistiğe bağlandı; şut türü ve metre mesafesi audit ile aynı. Canlı yalnız diğer oyun 10≤m<30 için V12.15 odds ×1.35; penaltı/frikik/kontra ve diğer mesafeler değişmez. Gol, şut, pas, kaleci ve hareket kuralları değişmedi. Üç rapor ilk/V12.15/canlı tahminleri gösterir; doğrulama refined toplamı ile yapılır, seedler korunur. JS parse, 3 eski/3 yeni eş seed teknik maçta xg/openXg/halfXg hariç bütün skor, istatistik ve audit birebir aynı; canlı xG refined toplamıyla eşit. [{"ratings":["75","75"],"goals":[2,1],"old":[0.8305185200230522,1.3682938063393917],"live":[0.9473221548505103,1.7046497904873097]},{"ratings":["70","80"],"goals":[2,1],"old":[1.0108225778074782,0.5233772930857339],"live":[1.2551951683203255,0.6015151885111925]},{"ratings":["60","90"],"goals":[0,9],"old":[0.24088935198121847,4.09617086685184],"live":[0.24691730049674915,4.737501116123124]}]. Üç sahte worker raporu seed, yeni etiket ve ayar geri yükleme kontrolü başarılı. Pages yayını henüz doğrulanmadı. xG şimdilik sabit; ileride farklı taktik/dizilişlerde tekrar denetlenebilir. Sıradaki 3-4-3 hücum bağlantısı ve 5-3-2 eşleşmesi, sonra pas tamamlanma etkisi ve bütünleşik regresyon; ana oyuna entegrasyon yok.

## V12.22 — 3-4-3 hücum bağlantısı (11 Aralık)
V12.21 üzerinden iki deneysel hareket adayı denenip reddedildi. Aday A: merkez forveti (dep 140–410, mind≥-1) açık hat ve boşluk varsa topun 58 birim ilerisine yaklaştırma, ağırlık .62*position rating. Seed 81321, her rakibe 2 maç, taraf dönüşümlü, toplam 6 eski+6 aday; 5-3-2 gol 0/4→0/5, şut 12→11; 4-3-3 gol 4/6→2/1, şut 12→16; 4-4-2 gol 1/2→2/1, şut 17→20. Aday A ana hedefi çözmedi. Aday B: top kanattayken aynı kanat forvetini iç koridora ve topun 65 birim ilerisine, lane≥14, pressure≥18, .68*position rating. 5-3-2'ye karşı seed 81321 ve 943127, her birinde 4 eski+4 aday, eşit güç 75, farklı maç seedleri, 2/2 taraf. İlk grup gol 0/7→2/10, şut 16→24, ikinci grup gol 2/7→1/3, şut 24→16. Birleşik gol 2/14→3/13, şut 40→40. Küçük ve tutarsız örneklem; aday B de reddedildi. Hiçbir hareket adayı kaynakta uygulanmadı. Savunma örtüsü ve xG aynı.
Mevcut 3-4-3 konumsal analiz · 30 maç raporuna iki ölçüm eklendi: açık oyun top sahibi rolüne göre .5sn örneklerde merkez/kanat ileri pas seçeneği var/yok; mevcut merkez ölçümünün aynısı, kanat x<140 veya >280. Açık oyun saha oyuncuları arası gerçek pas uçuşlarında D/M/F rol çifti, deneme, ileri (hedef en az 15 birim ileride), ilk takım kontrolü, sonuçlanan. Sonraki sahipsiz top kazanımı sayılmaz, maç sonunda kesilen uçuşlar sonuçlanmamış olabilir. Sadece spatialEnabled tanıda, normal oynanış ve RNG değişmez. JS parse ve 3 eski/3 yeni eş seed maçta yeni ölçüm alanları dışında skor ve tüm istatistikler birebir aynı; örnek ve pas toplam sınırları doğrulandı. Yeni tarayıcı raporu henüz doğrulanmadı. Sıradaki V12.22 mevcut 3-4-3 konumsal analiz · 30 maç; ilk iki eşleşme ile karşılaştırıp hangi bağlantıya müdahale edileceğini seç. Ana oyun değişmedi.

## V12.22 kullanıcı testi — konumsal analiz 30 maç (11 Aralık)
Seed 12108, 5/5 taraf, güç 75, eşit taktik. 3-4-3/rakip: 5-3-2 G/B/M 2/4/4 gol 10/14 şut 50/101 xG maç başı .72/1.38; 4-3-3 3/3/4 gol 10/12 şut 75/88 xG .96/1.24; 4-4-2 0/3/7 gol 7/17 şut 67/106 xG .84/1.54. Toplam 5/10/15, 27/43 gol,192/295 şut. FF pas deneme/ileri/takım kontrolü/sonuçlanan: 339/150/267/337 vs 206/111/189/205; 351/163/298/348 vs 383/172/321/380; 410/169/342/407 vs 226/114/209/224. MF:315/232/245/314 vs240/209/205/239;319/242/268/316 vs215/162/185/215;293/220/250/292 vs254/230/219/252. Forvet top sahibi ileri seçenek yok %82.7/84.6,81.6/85.4,88.5/85.0. Orta saha hiç ileri seçenek yok %45.8/44.6,43.3/37.0,38.5/45.4. Forvetlerin ileri seçeneği az olması her dizilişte yaygın, tek başına sorun kanıtı değil. 5-3-2 ve 4-4-2 karşısında 3-4-3 FF pası daha fazla ve tamamlanma oranı düşük; şut sayısı da düşük. Tarayıcı raporu doğrulandı.
## V12.23 — hücum şut kararı tanısı
Aday yalnız 3-4-3 forvet, gd<140, angle>.25, açık hat>14, shotScore>=85, en iyi pas yok veya ileri<15 ve shotScore>=.55*passScore ise şut. İlk 24 maç çağrısı süre sınırına takıldı, sonuç yok. Seed 519871, 5-3-2 ve 4-4-2 karşısında 2 eski+2 aday her rakip, toplam 8 maç: bütün ölçülen gol, şut, xG, karşı karşıya, FF pas aynı; aday etkisiz veya mevcut kararla örtüşüyor. Kaynağa uygulanmadı.
Yeni tanı sadece spatialEnabled ve açık oyun forveti passScore aşamasına ulaştığında: n, gd<145, açı>.12, açık hat>9 veya lob, shotScore>=dribbleScore, shotScore>=.7*passScore iç içe sayımları ve en iyi pas ileri>=15 / yatay geri / yok. Erken boş kale/orta gibi aksiyonlar hariç; bunlar zaman adımı örnekleri, ayrı pozisyon değil ve tekrar olabilir. Mevcut 3-4-3 konumsal analiz raporuna eklendi. Motor hareket/şut/özellik/xG/RNG aynı. JS parse ve 2 eski+2 yeni maçta yeni sayaç dışı tüm istatistikler ve skor aynı, sayaç sınırları doğrulandı: [{"rival":"5-3-2","goals":[1,2],"attack":[{"n":99,"near":2,"angle":2,"lane":1,"quality":1,"shotRule":1,"forward":32,"back":67,"none":0},{"n":86,"near":5,"angle":5,"lane":5,"quality":5,"shotRule":5,"forward":16,"back":70,"none":0}]},{"rival":"4-4-2","goals":[0,1],"attack":[{"n":54,"near":7,"angle":7,"lane":7,"quality":7,"shotRule":7,"forward":14,"back":40,"none":0},{"n":122,"near":2,"angle":2,"lane":1,"quality":1,"shotRule":1,"forward":22,"back":100,"none":0}]}]. Sıradaki 3-4-3 konumsal analiz · 30 maç. Tarayıcı raporu henüz doğrulanmadı. Ana oyun değişmedi.

## V12.23 kullanıcı testi — hücum kararları 30 maç (11 Aralık)
İlk ekran eski rapor gösterdi; main 9de2151 ve Pages build başarılıydı, Ctrl+F5/refresh sonrası yeni bölüm göründü. Seed 12108, aynı 3-4-3 / 5-3-2,4-3-3,4-4-2 eşleşmeleri; önceki sonuçlar birebir aynı. Karar toplam/yakın/açı/hat/kalite/şut eşiği/ileri/yatay-geri/yok:
5-3-2: 1330/32/32/24/24/22/396/934/0 vs 547/66/66/61/61/58/144/403/0.
4-3-3: 1229/54/54/46/46/45/410/819/0 vs 1437/64/64/51/51/43/513/924/0.
4-4-2: 1528/57/57/51/51/47/493/1035/0 vs 644/78/78/66/64/58/184/460/0.
Birleşik 4087/143/143/121/121/114/1299/2788/0 vs 2628/208/208/178/176/159/841/1787/0. Yakın oranı %3.50/%7.91; şut ve pas eşiğini açık hatta geçen %94.2/%89.3. Karar örnekleri tekrar sayılabilir; erken aksiyonlar hariç. Önemli bulgu kaleye yakın top sahibi kararlarının azlığı, nedensellik veya tüm pozisyonların oranı değil.
## V12.24 — üç hücum adayı reddedildi; rol ve top teslim alma tanısı
A: 3-4-3 forvet top sahibi, rakip çizgisine doğru güvenli ileri pas (depth 145–320, forward>25, lane>20, pressure>25, ofsaytsız) için max22 puan ekleme. Seed 519871, 5-3-2 ve 4-4-2 karşısında 2 eski+2 aday, 8 maç. Ölçülen gol/şut/xG/yakın karar sayıları değişmedi; aday uygulanmadı.
B: 3-4-3 forvet gd145–310, phase<.95, pr>32, nötr/hücum mind, ileri hız>18, 35 birim ileri hat>20 ve boşluk>25, en iyi pas ileri<25 ise pası kısa süre beklet. Aynı 8 maç: 5-3-2 gol 1/3→2/1, şut 12/21→13/26, xG 1.07/2.63→1.08/2.92, yakın 8/14→7/22; 4-4-2 gol 2/2→2/4, şut 16/23→18/18, xG 1.38/2.59→1.97/1.45, yakın 7/28→12/12. Tutarsız, uygulanmadı.
C: 3-4-3 nötr/hücum, top kaleye çizgi mesafesi>145 iken topsuz kanat forveti nominal ileri hedefi 35→65; diğer aday araması, ofsayt, merkez, savunma aynen. Seed519871 5-3-2 ve 4-4-2: gol 1/3→2/2 ve 2/2→2/2; şut 12/21→12/17 ve16/23→21/14. Ayrı seed781337 5-3-2,4-4-2,4-3-3: gol 0/1→1/8,1/3→1/2,4/3→2/3; şut 13/21→10/18,16/24→12/29,20/17→19/16. 20 maç, ikinci grup iyileşme yok; uygulanmadı. Üç aday toplam 36 teknik maç, küçük örnek. Mevcut V12.23 oyun dengesi aynen.
Yeni ölçüm sadece spatialEnabled: karar örnekleri merkez/kanat forvet rolü, toplam/yakın ve mesafe toplamı; mevcut açık oyun saha pası hedef forvetse deneme/ileri/sonuçlanan/hedefin ilk kontrolü/yakın kontrol/mesafe toplamı. Gerçek top alıcı hedef değilse hedef teslimi sayılmaz, sahipsiz topun sonraki kazanımı yok. Kale merkezi Öklid mesafesi <145 saha birimi, rol dizilişe göre, 5-3-2 ve 4-4-2 kanat forveti rolü yok. Ölçüm RNG, karar, hareket ve skor değiştirmez. JS parse ve 3 eski/3 yeni eş seed maçta yeni alanlar hariç skor ve istatistikler birebir eşit; rol toplam ve teslim sınırları doğrulandı. Teknik örnek: [{"rival":"5-3-2","i":0,"goals":[1,2],"roles":[{"C":{"n":23,"near":2,"distance":5755.922890822168},"W":{"n":76,"near":0,"distance":22234.690655022645}},{"C":{"n":86,"near":5,"distance":22568.364868653018}}],"receives":[{"W":{"n":50,"resolved":50,"received":42,"near":0,"distance":12943.094332132001,"forward":27},"C":{"n":28,"resolved":28,"received":23,"near":3,"distance":5472.046494350515,"forward":19}},{"C":{"n":61,"resolved":61,"received":52,"near":3,"distance":12676.103141682459,"forward":43}}]},{"rival":"4-4-2","i":1,"goals":[0,1],"roles":[{"C":{"n":54,"near":7,"distance":12236.664857297461}},{"C":{"n":25,"near":2,"distance":6267.511056877277},"W":{"n":97,"near":0,"distance":29330.022706895277}}],"receives":[{"C":{"n":53,"resolved":53,"received":43,"near":5,"distance":9690.503643794656,"forward":43}},{"W":{"n":43,"resolved":43,"received":37,"near":0,"distance":10415.704586793594,"forward":22},"C":{"n":34,"resolved":34,"received":26,"near":2,"distance":5900.043627492891,"forward":30}}]},{"rival":"4-3-3","i":0,"goals":[0,2],"roles":[{"C":{"n":16,"near":2,"distance":3637.9134034268955},"W":{"n":68,"near":1,"distance":19529.02772964032}},{"W":{"n":96,"near":0,"distance":28696.29343162648},"C":{"n":24,"near":6,"distance":5030.513418679843}}],"receives":[{"W":{"n":37,"resolved":37,"received":31,"near":0,"distance":8798.824792421958,"forward":22},"C":{"n":22,"resolved":22,"received":16,"near":3,"distance":3390.201028990031,"forward":17}},{"W":{"n":49,"resolved":48,"received":40,"near":0,"distance":11815.575529638942,"forward":28},"C":{"n":30,"resolved":30,"received":24,"near":5,"distance":5140.258990594241,"forward":21}}]}]. Tarayıcı raporu henüz doğrulanmadı. Sıradaki 3-4-3 konumsal analiz · 30 maç veya teknik grup analizi; adayları tekrar körlemesine denemek yerine hangi role topun nerede ulaştığını belirle. Ana oyun değişmedi.

## V12.24 kullanıcı testi — forvet teslim alma (11 Aralık)
30 maç seed 12108, güç 75, eşit taktik. V12.23 skor/şut/karar sonuçları aynı. Forvet rolü karar n/yakın/ortalama kale mesafesi: 5-3-2 C 375/30/246.5 vs547/66/232.0; W 955/2/291.0 vs yok. 4-3-3 C289/47/225.5 vs295/60/227.4; W940/7/293.2 vs1142/4/291.2. 4-4-2 C372/54/252.4 vs644/78/243.0; W1156/3/293.9 vs yok. Pas deneme/ileri/sonuçlanan/hedef aldı/yakın aldı/ortalama alma mesafesi: 5-3-2 C285/243/285/191/18/239.0 vs545/418/543/486/65/228.6, W446/215/443/391/4/293.4. 4-3-3 C303/254/298/237/47/218.9 vs316/232/313/255/44/226.7; W439/221/438/390/9/279.8 vs394/210/394/349/0/294.7. 4-4-2 C319/255/317/241/48/213.9 vs560/422/555/494/66/233.4; W461/211/459/415/3/294.7. 3-4-3 toplam merkez 669 teslim,113 yakın (%16.9); kanat1196 teslim,16 yakın (%1.34); karar örnekleri C1036/131 yakın, W3051/12 yakın. 4-3-3 kanatları da yakın teslim üretmiyor; sorun yalnız kanat mesafesi değildir. Tarayıcı raporu doğrulandı.
## V12.25 — ters kanat forveti iç koridor denemesi
Aday sadece 3-4-3, top bizde, topsuz kanat forveti, rakip kale çizgisine top sahibi mesafesi<340 saha birimi, top merkezden>40 yanal uzakta, forvet topun ters kanadında, mind>=0, style wide değil. Nominal x hedefini 210+(rol.x-210)*.42 yapar; mevcut boş alan, pas hattı, ofsayt, aday hareket araması ve hız korunur. İlk aday direction!=wings idi; yayımlanan kapsam mix/center ile sınırlandırıldı, açık left/right/wings yön tercihlerine dokunulmaz. Testler mix, güç75, 4-3-3 dahil, her eşleşmede 2 eski+2 aday, iki ayrı seed grubu, toplam 20 maç. Seed914711 5-3-2: gol 5/2→4/1, şut11/21→16/20, xG1.10/2.39→1.77/2.68; 4-4-2 gol2/3→3/2, şut13/27→20/20, xG1.49/4.11→2.31/2.90. Seed682139 5-3-2 gol2/2→2/2, şut9/20→9/20, xG1.09/1.94→1.29/2.60; 4-4-2 gol3/5→3/0, şut17/18→20/18, xG2.04/2.04→2.17/1.67; 4-3-3 gol3/2→3/2, şut19/19→23/13, xG1.79/2.75→4.11/2.27. Birleşik 3-4-3 gol15→15, rakip14→7, şut69→88, rakip105→91, xG7.51→11.65 (yuvarlak maç xG toplamı), yakın kanat teslimi3→8. 5-3-2 xG farkı -2.14→-2.22, düzelmedi; gol dağılımı küçük örneklem, kesin denge kanıtı değil. Genel şut/xG artışı ve rakip şut düşüşü nedeniyle demo geçici aday olarak uygulanır, ana oyuna aktarılmaz. JS parse, 3 kapsam dışı eski/yeni çiftte bütün skor ve istatistikler aynı; aday bir mix eşleşmesinde önceki sonucu tekrar üretti: [{"f":"4-3-3","r":"4-4-2","dir":"mix","same":true,"goals":[3,0],"shots":[10,6]},{"f":"3-5-2","r":"5-3-2","dir":"mix","same":true,"goals":[4,1],"shots":[14,9]},{"f":"3-4-3","r":"5-3-2","dir":"wings","same":true,"goals":[0,2],"shots":[4,13]},{"f":"3-4-3","r":"4-4-2","dir":"mix","same":false,"goals":[3,0],"shots":[12,5]}]. Sıradaki V12.25 3-4-3 konumsal analiz · 30 maç, seed12108 önceki V12.24 referansı ile karşılaştırılacak. Pages doğrulanmadı. xG formülü, özellikler ve diğer kurallar değiştirilmedi.

## V12.25 kullanıcı testi — 30 maç (12 Aralık)
Seed 12108, güç75, eşit taktik, her rakibe 10 maç, 5/5 taraf. 3-4-3/rakip: 5-3-2 G/B/M 2/4/4, gol12/16, şut52/115, xG maç başı .66/1.75, karşı karşıya .60/3.40. 4-3-3 5/2/3, gol14/10, şut84/93, xG1.11/1.34, karşı karşıya1.50/2.50. 4-4-2 4/3/3, gol12/13, şut60/106, xG.89/1.35, karşı karşıya.80/2.60. Toplam 11/9/10, gol38/39, şut196/314, xG26.60/44.40 (yuvarlanmış ortalamalardan); V12.24 5/10/15,27/43,192/295,25.20/41.60. Sonuçlar iyileşti, xG farkı -16.40→-17.80 kötüleşti. Merkez teslim 675, yakın134; kanat teslim1150, yakın19; karar yakın43+81+54=178 (eski143). 5-3-2 hücum dezavantajı açık. Tarayıcı raporu doğrulandı.
Ek bağımsız eski/yeni karşılaştırma V12.24/V12.25, seed366217+i*7919, 2 maç/rakip 1/1 taraf, 6 eski+6 yeni. 5-3-2 gol1/2→1/0, şut10/22→12/16, xG.90/2.74→1.05/1.76; 4-4-2 gol1/5→1/2, şut14/22→12/21, xG2.37/3.09→1.65/2.36; 4-3-3 gol3/1→7/3, şut15/18→25/14, xG1.52/2.98→3.72/1.86. Toplam gol5/8→9/5, şut39/62→49/51, xG4.79/8.81→6.42/5.98. Üç teknik seed ve tarayıcı grubu birlikte 46 eşleşmiş senaryo (92 maç), tümü eşit güç ve varsayılan taktik; xG farkı yaklaşık -26.14→-17.83, gol47/65→62/51. Önceki iki seed aday kapsamı varsayılan mix'te aynı. Birleşik sonuç olumlu ama 5-3-2 özelinde sorun devam ediyor, bazı gruplar kötüleşti; kesin kalibrasyon veya tüm taktikler için güvence yok. V12.25 geçici korunur, genel pas doğrulamasına dönülür; 3-4-3 ve 5-3-2 eşleşmesi açık takip maddesi.
## V12.26 — saha pası kontrollü test ve bağımsız maç kontrolü
V12.25 üzerinde kontrollü pass(target)→step(.05) açık oyun, 2 taraf×4 ileri mesafe80/125/180/230×3 marker yatay farkı -32/16/55×8 seed, 192 senaryo/özellik, 576 uçuş. Pasör 60/75/90, diğer özellikler75, marker pas hattının %55 ilerisine, diğer saha oyuncuları uzak, top ve alıcı merkez. Seed imul(i,2654435761)^0x9a1bb. Tüm uçuşlar sonuçlandı. Kısa80/125 her özellikte 44/48 ve44/48; uzun180/230 48/48 ve48/48. Toplam 184/192 her özellikte; hedef sapması toplam 1790.48/1242.37/694.27 (ortalama 9.33/6.47/3.62). Seçili kolay pozisyonlar genel maç oranı değil; pasör özelliği hedef sapmasında doğru yönlü ama alıcı hareketiyle tamamlanma farkı kaybolabiliyor.
Kaynakta alıcı açık oyun pası başladığı anda gerçek flight.tx/ty hedefini biliyor. Deneysel aday sadece saha oyuncusunun açık oyun pasında ilk .10s nominal hedef, sonraki clamp(.34/rating(alıcı pozisyonu),.24,.48)s gerçek hedefe geçiş; mevcut uçuş ve isabet hesabı aynı. Daha zorlu ikinci kontrollü grup: marker %91 ileride, yatay -20/12/28, seed imul(i,2654435761)^0x32a8c, aynı 192/özellik, eski/yeni toplam1152 uçuş. Eski 60:39/34/45/48 başarılı (166/192);75:43/35/45/48 (171/192);90:43/37/48/48 (176/192). Aday 60 aynı,75 ilk mesafe42 (170/192),90 aynı. Hedef sapması aynı, inişte alıcı mesafesi arttı ama amaçlanan tamamlanma farkı iyileşmedi; aday reddedildi. Mevcut motor zaten bu seçili zorlu senaryoda 60→90 artışı veriyor. Sonuçlar gerçek maç dağılımını temsil etmez. Yeni mekanik uygulanmadı.
V12.26 engine.js aynen V12.25; yeni Bağımsız pas kontrolü · 30 maç butonu seed867431, aynı üç özellik grubu, 10 maç/grup, 5/5 taraf ve diğer özellikler75. Eski Pas analizi seed54117 korunur. App/index/worker sürüm 12.26, JS parse, her iki raporun mock worker çağrı, seed, etiket ve ayar geri yükleme kontrolleri başarılı; gerçek 30 maç ve Pages henüz doğrulanmadı. Sıradaki bağımsız pas kontrolü, sonra bütünleşik test ve açık 5-3-2 maddesi. Ana oyun değişmedi.

## V12.26 kullanıcı testi — bağımsız pas kontrolü (12 Aralık)
30 maç, seed867431, 4-3-3, 60/90 tek özellik, diğerleri75, her grup10 maç 5/5 taraf. Saha kısa 689/765 (%90.1) vs672/743 (%90.4); hedef sapması5.74/3.05; baskılı 86.0/88.4, baskısız92.0/91.3. Saha uzun271/366 (%74.0) vs264/336 (%78.6); sapma11.66/5.68; baskılı73.3/80.2, baskısız74.4/77.7; pas arası59/47, hava kaybı19/14. Kaleci kısa22/23 (%95.7) vs25/26 (%96.2), sapma3.57/1.88. Kaleci uzun22/35 (%62.9) vs16/24 (%66.7), sapma11.87/4.32; baskılı50/62.5, baskısız68/68.8, pas arası5/4, hava kaybı8/4. Tüm dört tamamlanma ve sapma karşılaştırması beklenen yönde; kaleci grupları küçük, saha kısa başarı farkı çok az, baskı ve pas mesafesi dağılımları farklı, nedensellik için kontrollü testler esas. V12.26 kontrollü uçuşlar ve önceki pas tanıları ile birlikte mevcut pas sistemi geçici kabul; yeni katsayı veya alıcı tepkisi uygulanmaz. Tarayıcı raporu doğrulandı.
## V12.27 — bütünleşik motor kontrolü
Yeni 48 maç butonu, 6 grup×8, 4/4 taraf, her grup seed972431+j*104729+i*7919 (bağımsız maç seed). Gruplar: 4-3-3/4-3-3 güç75/75,70/80,60/90; 3-4-3/5-3-2 güç75/75 varsayılan; aynı dizilişler güç75/75, ilk mind1 direction wings press65, ikinci mind-1 passing1 line40; 4-2-3-1/4-4-2 güç80/70, ilk mind1 passing-1 press70 line65, ikinci mind-1 passing1 line40. Diğer taktikler varsayılan. Sonuç G/B/G, maç başı iki taraf ayrı gol/şut/xG, top/pas/enerji, karşı karşıya/faul/ofsayt ve en büyük fark; genel toplam maç başı iki takım ve teknik kontroller. Şut kaydı n/goal/refined xG eşitliği, sonuç kategorileri toplamı, pas sayıları ve enerji sınırı; eksik maç ve hata durumunda rapor durur, ayarlar geri yüklenir. Teknik kontrol denge kanıtı değildir, 8 maç küçük, taktik paketinde değişkenler birlikte değişir. Ön teknik örnek her grupta bir gerçek maç (i=j%2), fiziksel taraf sırasıyla skorlar 2-1,1-0,0-5,1-0,0-1,0-4; şut/xG/pas/enerji kontrolleri geçti. UI mock başarı 48/48 ve 96/96, hata yolu, seed ve ayar restorasyonu doğrulandı. JS parse geçti. engine.js değiştirilmedi; app/index/worker cache 12.27. Gerçek 48 maç ve Pages doğrulaması bekliyor. 5-3-2 dezavantajı açık takip maddesi; ana oyun ve sunucu entegrasyonu henüz yapılmadı.

## V12.27 kullanıcı testi — bütünleşik motor (12 Aralık)
48/48 maç, 96/96 takım teknik kontrolü, sonuçlanmamış şut 3 (devre/maç sonu dahil; nedeni ayrı doğrulanmadı). Genel maç başına gol3.04, şut17.90, xG2.77, pas228.1, pas isabeti83.7%, faul13.19, ofsayt0.13; toplam15 penaltı,6 kırmızı. Grup ilk/ikinci takım G/B/G, maç başı gol, şut, xG:
75/75 4-3-3 7/0/1,1.75/.38,8.38/8.38,1.13/1.03.
70/80 4-3-3 1/1/6,.63/2.38,6.38/12.25,.61/2.17.
60/90 4-3-3 0/0/8,.13/4.88,4.25/15.00,.34/3.80.
3-4-3/5-3-2 dengeli 0/4/4,.50/1.13,5.75/10.88,.55/1.53; karşı karşıya0/2.63.
3-4-3/5-3-2 farklı taktik 1/3/4,.75/1.38,6.13/11.25,.79/1.31; karşı karşıya.50/1.88.
4-2-3-1/4-4-2 80/70 farklı taktik 7/1/0,3.75/.63,13.63/5.13,2.85/.53.
Güç sıralaması doğru yönde, eşit güç grubunda 7/1 galibiyet ve gol14/3 ancak şut67/67, xG yakın; 8 maç küçük örneklem, sistematik taraf farkı kanıtı değil. 5-3-2 iki taktik grubunda 8 galibiyet,7 beraberlik,1 mağlubiyet. 3-4-3 sorunu açık. Ofsayt düşük ve penaltı frekansı not edildi; karma güç/taktik grupları gerçek lig dağılımı değil. Teknik doğrulama denge veya ana oyun entegrasyon onayı değildir.
## V12.28 — hedefli denge kontrolü
Yeni 50 maç butonu: 20 eşit 4-3-3 / 4-3-3 ve 5-3-2 / 3-4-3,4-3-3,4-4-2 her biri10 maç, bütün güçler75, varsayılan taktikler, yarı yarıya taraf dağılımı, bağımsız seed6843197+j*104729+i*7919. İlk eşit grupta fiziksel taraf 0/1 galibiyet, toplam gol, xG ayrıca raporlanır; takım etiketi sonuçlarıyla karıştırılmaz. Önceki 48 maç butonu ve seed aynen korunur. 50 maç teknik kontrol 100 takım; mock ile iki rapor, grup sayıları/seed, fiziksel taraf satırı, hata ve ayar geri yükleme yolu doğrulandı, JS parse geçti. engine.js aynı, app/index/worker cache12.28. Tarayıcı testi henüz çalıştırılmadı; 20 eşit maç ve 10 rakip başına ön taramadır, kesin denge kanıtı değildir. Ana oyun değiştirilmedi.

## V12.28 kullanıcı testi — eşit güç ve 5-3-2 (12 Aralık)
50/50 maç,100/100 teknik takım kontrolü,3 sonuçlanmamış şut. Genel maç başı gol2.22, şut16.86, xG2.02, pas233.6, pas isabeti84.4%, faul12.02, ofsayt.04;13 penaltı,9 kırmızı. 20 eşit 4-3-3 etiket G/B/G12/1/7, gol1.50/1.00, şut8.80/8.45,xG1.17/1.03. Fiziksel taraf G/B/G10/1/9, toplam gol27/23,xG21.71/22.41; bu örneklemde büyük taraf yanlılığı görünmüyor. 5-3-2 / 3-4-3 G/B/G7/2/1, gol1.50/.40,şut11.30/4.30,xG1.53/.33,karşı karşıya2.60/.20. 5-3-2 / 4-3-3 7/2/1,gol1.70/.60,şut10.50/7.30,xG1.24/.75,karşı karşıya2.40/.60. 5-3-2 / 4-4-2 3/4/3,gol.90/1.00,şut7.70/8.70,xG.74/1.10,karşı karşıya.40/1.20. Toplam 5-3-2 17G/8B/5M, eşleşmeye bağlı üstünlük, genel güç azaltma gerekçesi yok. Tarayıcı raporu doğrulandı; küçük örneklem. Ofsayt sıklığı, penaltı ve kırmızı frekansı açık denge maddesi.
## V12.29 — iki aday reddedildi, karşı taktik kontrolü
Aday A: mevcut 5-3-2 kanat bekleri hücum derinlik tavanı aynı kanatta top derinliği-20→+15, diğer durumda -110→-80; geri kalan aynı. Seed718491, her rakibe 2 eski+2 aday (12 maç), güç75, varsayılan taktik. İlk taraf 5-3-2. 3-4-3 gol2/1→2/2,şut22/10→25/15,xG2.76/.94→2.58/1.79; 4-3-3 gol5/3→3/0,şut24/16→28/10,xG3.07/1.22→3.75/.76; 4-4-2 gol3/4→3/3,şut16/22→17/20,xG1.56/3.52→1.49/2.31. 4-3-3 üstünlüğü artıyor, reddedildi.
Aday B: alan savunmasında top own-depth<350, açık oyun ve merkezde iki tehdit forvet varsa pres yapmayan merkezi stoperlerin uçtaki ikisine farklı hedef, üçüncüye nominal bölge; diğer akış aynı. Aynı 12 maç: 3-4-3 gol2/1→3/1,şut22/10→13/9,xG2.76/.94→1.39/.55; 4-3-3 gol5/3→6/1,şut24/16→28/7,xG3.07/1.22→3.45/.53; 4-4-2 gol3/4→1/4,şut16/22→16/21,xG1.56/3.52→1.95/2.74. Tutarsız ve 4-3-3 kötüleşti; reddedildi. Hiçbir aday engine.js'e yazılmadı.
Mevcut motorda ön 6 maç: 3-4-3 / 5-3-2, güç75, seed891734+i*7919, 1/1 taraf, rakip varsayılan. Dengeli gol1/7,şut4/27,xG1.13/3.07; merkez kısa pas tempo45 gol3/3,şut16/26,xG1.47/3.73; defansif çizgi40 pres40 gol2/4,şut7/24,xG.81/2.65. Her paket 2 maç; kesin taktik kanıtı değil. Yeni 30 maç butonu aynı üç paketi 10'ar maç, 5/5 taraf, aynı bağımsız başlangıç seed4278191+i*7919 ile karşılaştırır; davranış değişince RNG ayrışabilir. Önceki 48/50 testleri korunur, yeni test teknik 60 takım. JS parse ve üç raporun mock grup/seed, hata ve ayar geri yükleme kontrolü başarılı. Engine.js ve ana oyun değişmedi. Gerçek 30 maç ve Pages doğrulaması bekliyor.

## V12.29 kullanıcı testi — karşı taktik (12 Aralık)
30/30 maç,60/60 teknik takım kontrolü,4 sonuçlanmamış şut. Seed4278191+i*7919, 10 maç/paket, 5/5 taraf, 75/75. İlk taraf 3-4-3, rakip 5-3-2 varsayılan. Dengeli G/B/G3/4/3,gol.50/.70,şut5.20/11.00,xG.55/1.33,top53.1/46.9,pas81.6/85.0,enerji71.47/71.19,karşı karşıya.50/2.00,faul5.40/5.50,ofsayt.20/.10. Merkez kısa tempo45 G/B/G2/1/7,gol.80/2.10,şut7.80/10.90,xG.78/1.39,top55.9/44.1,pas84.0/84.7,enerji74.63/73.99,karşı karşıya.50/2.00,faul7.30/9.50,ofsayt0/.20. Defansif çizgi40 pres40 G/B/G1/2/7,gol.60/2.00,şut4.30/12.70,xG.45/2.00,top51.1/48.9,pas79.9/86.0,enerji71.81/70.59,karşı karşıya.60/2.70,faul7.10/5.90,ofsayt.10/0. Genel maç başı gol2.23,şut17.30,xG2.16,pas227.8,isabet83.4%,faul13.57,ofsayt.20;6 penaltı,4 kırmızı. Dengeli en iyi skor dağılımı, merkez kısa hücum artışı ama sonuç kötü, defansif paket kötü. Paketler birden çok ayar içerir; kesin tek ayar etkisi yok.
## V12.29 ek teknik tanı — 5-3-2 ve kanat koşusu
Gerçek engine.js, spatialMatch, validation, seed376381+i*7919, eşit75, varsayılan taktik, her rakibe 4 maç (2/2 taraf), 12 maç. İlk taraf 5-3-2. 3-4-3 karşısında gol8/5, şut50/25, xG6.605/4.721, karşı karşıya9/7; ilk takım 7 diğer açık oyun,2 kontra,0 duran top. Rakip 7 (4 diğer,1 kontra,2 duran top). 3-4-3 kanat forveti hedefe teslim147, yakın0 (145 saha birimi sınırı). 4-3-3 karşısında gol3/3,şut36/29,xG4.587/3.888,karşı karşıya5/4 (5-3-2:3 diğer,1 kontra,1 duran top). 4-4-2 karşısında gol5/8,şut43/32,xG4.043/6.275,karşı karşıya5/9. Örnek küçük, kontra motorun 3s penceresi; diğer açık oyun kategorisi nedensellik kanıtı değil. 
Aday: açık oyun, top rakip kaleye255 birimden yakın, karşı kanattaki geniş forvet, yön mix/center, stil wide değil, mind>=0; başlangıç ileri hedef35→78, kalan konum seçimi/ofsayt aynı. Aynı seed ilk iki maç/rakip (6 eski+6 aday): 5-3-2/3-4-3 gol4/3→3/1,şut25/9→25/5,xG3.46/1.67→2.79/.55, rakip kanat yakın teslim0→0; 5-3-2/4-3-3 gol2/2→3/0,şut17/13→20/9,xG1.89/1.20→2.55/1.02, rakip kanat yakın0→1; 4-4-2 kontrolü birebir aynı. Aday reddedildi, kaynakta değişiklik yok. 3-4-3/5-3-2 eşleşmesi çözülmüş sayılmıyor; diğer motor kontrollerine geç, daha sonra ayrı konumsal tasarım ve geniş örneklemle geri dön. 
## V12.29 ek teknik kontrol — müdahale/faul/kart
Gerçek engine.js 30 maç, 4-3-3/4-3-3 güç75/75, eşit varsayılan taktik, ilk takım tackle -1/0/1, rakip0, her grup10 maç 5/5 taraf, aynı bağımsız başlangıç seed693271+i*7919. İlk tek 30 maç çağrısı süre sınırına takıldı ve sonuç kullanılmadı; üç ayrı 10 maç çağrısı tamamlandı. Şut sayısı/gol/refined xG tutarlılığı 60 takımda doğrulandı. İlk/rakip toplam:
Temkinli faul31/58,sarı7/16,kırmızı0/2,kazanılan penaltı1/1,ofsayt0/0,top kapma24/42,şut93/82,xG11.402/10.170,gol11/14.
Normal faul55/54,sarı12/13,kırmızı0/0,kazanılan penaltı0/2,ofsayt2/0,top kapma27/24,şut84/96,xG8.851/11.203,gol9/10.
Sert faul61/56,sarı15/11,kırmızı1/0,kazanılan penaltı0/0,ofsayt1/0,top kapma25/28,şut92/80,xG9.539/8.607,gol9/10.
İlk takım faul ve sarı kart yönü beklenen, ancak sert müdahalenin top kapma kazancı kanıtlanmadı ve kırmızı/penaltı örneklemi küçük. 30 maç toplam faul315, sarı74, kırmızı3, penaltı4, ofsayt3. Saha dengesi ve gerçek lig dağılımı hakkında kesin oran değil. Müdahale katsayıları korunur, ofsayt/tuzağı ve sert müdahale risk-ödül dengesi açık. Bu güncelleme yalnız günlük; engine/app/worker/index ve ana oyun değişmedi, demo V12.29.

## V12.29 ek teknik kontrol — ofsayt kuralı ve tuzak (12 Aralık)
Mevcut engine.js doğrudan çalıştırıldı, kaynakta değişiklik yok. 20 kontrollü pas başlatma senaryosu (10 durum × 2 fiziksel yön): ikinci sondaki rakipten ve toptan ileride, aynı hizada, topun gerisinde, kendi yarı sahasında, çizgi gerisinde, taç/korner/aut istisnası, frikikte ofsayt, ihraç edilen rakibin çizgiden çıkarılması. isAhead ve pass içindeki flight.offside beklenen değerlere 20/20 uydu. Ek 12 kontrollü varış (6 durum × 2 yön): uçuş hedefi alıcıya sabitlendi, d=.05, loft=false, RNG=.5, step(.05); ofsaytlı açık oyun/frikikte ofsayt sayacı +1, başarılı pas 0, rakibe free restart; ofsaytsız açık oyun ve taç/korner/aut istisnalarında top hedefe teslim ve başarılı pas +1, ofsayt0. 12/12 geçti. Bunlar hedef oyuncunun doğrudan pas/varış testleri, tüm fiziksel uçuş varyantları veya tüm futbol kuralı kapsamı değildir; ofsayt konumundaki hedefin seken/sahipsiz topu sonradan kazanması, başka oyuncuya müdahale, rakibin kasıtlı oynaması/kurtarışı ayrımı ayrıca açık.
32 gerçek tam maç, 4 grup×8, 4/4 taraf, güç75/75, 4-3-3/4-3-3, iki takım aynı çizgi (50 veya90), yalnız ilk takım offside 0/1, rakip0, diğer varsayılan. Aynı bağımsız başlangıç seed851219+i*7919; davranış farklılaşınca RNG ayrışabilir. İlk/rakip toplamları:
- Çizgi50 kapalı: gol8/6, şut82/61, xG11.326/8.447, karşı karşıya9/9, kendi ofsayt0/1, tuzak0.
- Çizgi50 açık: gol4/7, şut66/65, xG8.752/8.482, karşı karşıya7/10, kendi ofsayt0/1. İlk takım tuzak girişimi29, aktifken pas23, ileri pas10, belirlenen koşucuya6, tuzak nedeniyle ofsayt konumlu pas1, gerçekleşen tuzak ofsaytı1, toplam çizgi ilerlemesi46.36m (23 pas ölçümü, ort2.02m).
- Çizgi90 kapalı: gol9/11, şut76/51, xG8.634/6.846, karşı karşıya22/13, kendi ofsayt1/0, tuzak0.
- Çizgi90 açık: gol12/7, şut59/64, xG7.541/6.941, karşı karşıya19/17, kendi ofsayt1/3. İlk takım tuzak girişimi56, aktifken pas49, ileri41, belirlenen koşucuya24, tuzak nedeniyle ofsayt konumlu pas2, gerçekleşen tuzak ofsaytı2, toplam çizgi ilerlemesi95.64m (49 pas, ort1.95m).
Tuzak kapalı kontrolünde girişim0; açıkta 85 girişimde3 gerçekleşen tuzak ofsaytı (%3.5), toplam rakip ofsayt4. Yüksek çizgide girişim daha sık ancak başarı yüzdesi düşük ve rakip karşı karşıya pozisyonları artmış; 8 maç/grup, kesin risk/ödül veya galibiyet etkisi değil. Kuralın temel pas anı/teslim mantığı geçici onay, tuzak etkinliği ve dolaylı ofsayt olayları açık. Mevcut 0.75 sn tuzak, 3 sn bekleme ve hareket parametreleri değiştirilmedi; yapay ofsayt bonusu eklenmedi. Sıradaki iş: kontrollü koşucu/pas zamanlaması ve savunma çizgisi hareketi tanısı, ardından mümkünse tek hareket parametresi için eşleşmiş A/B, diğer açık diziliş ve sert müdahale risk/ödül konuları korunur. Yalnız günlük commit, ana oyun/engine/app/worker/index değişmedi.

## V12.29 ek teknik kontrol — ofsayt tuzağı zamanlama ve A/B (12 Aralık)
Mevcut engine.js üzerinden test; geçici adaylar bellekte çalıştırıldı, kaynak değişmedi. Tuzak tetikleme mevcut koşulları: açık oyun, aynı top sahibi, savunma en az3 kişi, top derinliği190–465, koşucu çizgiye göre -3..38 saha birimi, hız>5, ileri fark>35, mesafe<235, pas koridoru>13, savunma yayılımı<42, top ile en ileri savunmacı farkı>55, phase alt eşiği pozisyona bağlı .025+(75-skill)*.002 ve üst .55; tuzak .75s, bekleme3s, gerçek konumdan ofsayt, hareket ivmesi12. 
Tanı: sadece geçici pass ölçümü, RNG çağrısı eklenmedi; seed428731+i*7919, 4 maç/çizgi, 2/2 taraf, 75/75 4-3-3, iki taraf çizgi50 veya90, sadece ilk takım tuzak açık, diğer varsayılan. Çizgi50:12 girişim,10 aktif pas,0 başarı; bütün paslarda ort yaş .245s,3 eski algı penceresi, ort ilerleme2.803m. Belirlenen koşucuya3 pas, ort yaş.0167s,3 eski algı, ort başlangıç boşluğu6.746m, varış değil pas anı çizgi boşluğu5.963m, çizgi ilerleme.312m,0 flag. Çizgi90:25 girişim,22 pas,0 başarı; tüm pas ort yaş.2159s,11 eski algı, ilerleme2.678m. Koşucuya9 pas, ort yaş.1056s,7 eski algı, başlangıç boşluğu5.608m, pas anı boşluğu2.993m, ilerleme1.788m,0 flag. Pozitif boşluk koşucu çizginin gerisinde; süreler motor saati, gerçek futbol saniyesi değil. Küçük örneklem, pasların erken oluşması ve başlangıç boşluğu olası etken, kesin nedensellik yok. 
Aday A sadece trapSprint ivme12→20. Seed851219+i*7919, 3 eski+3 aday/çizgi, 12 maç, taraf 2/1 (eşleştirilmiş ama tam dengeli değil); ilk/rakip toplam gol,şut,xG,karşı karşıya; girişim/pas/başarı: çizgi50 eski2/3,25/27,3.333/3.501,1/6;11/9/1 → aday4/4,21/22,3.013/2.535,2/2;13/12/0. Çizgi90 eski5/4,25/24,2.677/2.358,5/7;16/13/1 → aday5/1,25/19,2.836/1.650,7/5;8/7/0. Rakip pozisyonları azalsa da tuzak başarısı2→0, küçük örneklem, reddedildi.
Aday B yalnız koşucunun savunma çizgisine uzaklık üst eşiği38→18 saha birimi. Seed428731+i*7919, 4 eski+4 aday/çizgi, 16 maç, 2/2 taraf. Çizgi50 eski7/2,38/30,6.777/2.729,5/0;12/10/0 → aday4/3,34/40,4.596/4.367,2/3;7/6/0. Çizgi90 eski2/3,19/34,1.916/4.084,3/2;25/22/0 → aday2/1,34/26,2.806/2.709,2/6;10/9/0. Girişim37→17, başarı0→0, rakip karşı karşıya2→9. Reddedildi.
Aday C yalnız phase alt eşiğinden .025 çıkarıldı (pozisyon bağımlı gecikme korunur). Aynı B başlangıç koşulları ve eski sonuçlar yeniden kullanılmak üzere 8 yeni aday maçı. Çizgi50 aday7/5,37/33,6.172/3.926,3/4;18/15/0. Çizgi90 aday2/4,28/35,3.321/3.435,9/8;33/28/0. Girişim37→51, başarı0→0, rakip karşı karşıya2→12. Reddedildi. 44 tam motor çalıştırması (8 tanı+12 A+16 B+8 C, bazı başlangıç senaryoları tekrar; 3 aday, tek değişkenli eşleşmiş ön taramalar). Adaylar yayınlanmadı, yapay ofsayt bonusu yok. Temel ofsayt pas/teslim kuralı geçici onay; tuzak etkinliği açık, üç adayın başarısız olması tüm olası çözümleri dışlamaz. Sıradaki öncelik dolaylı ofsayt/boşta top kontrollü kural senaryoları, ardından diğer açık risk-ödül ve diziliş konuları; tuzak için yeni davranış tasarımı gerekebilir. Bu commit yalnız günlük, engine/app/index/worker ve ana oyun değişmedi.

## V12.30 — seken ve sahipsiz top ofsayt düzeltmesi (12 Aralık)
V12.29 hata iki yönde doğrulandı: hedef oyuncu pas anında ofsaytta, pas hedefin uzağına düşüp loose olunca işaret unutuluyor; aynı oyuncu topu topluyor, ofsayt0. IFAB Law 11 (https://www.theifab.com/laws/latest/offside/ ve https://www.theifab.com/news/law-11-offside-deliberate-play-guidelines-clarified/) sekme/sapma/kurtarış ile kontrollü rakip oynama ayrımı referans alındı. 
Değişiklik: pas/şut anında (taç/korner/aut hariç) aktif takım arkadaşlarının isAhead konum anlık listesi flight.offsidePlayers. Top sahipsiz kaldığında, direkten döndüğünde, şut bloklandığında, kaleci sektirdiğinde veya mevcut orta uzaklaştırma çarpışma dalında liste korunur. offsideTouch gerçek hedef teslimi, hava topu kazananı ve loose topu toplayan oyuncuda kontrol eder; ihlalde rakip free restart ve ofsayt sayacı. İlk pasın audit kaydı loose olduğunda sonradan tekrar sayılmaz; hedefe ait mevcut trapCredit sahipsiz pas yolunda korunur. Rakip topu kontrol edip yeni pas/şut atınca yeni liste, kontrollü loose uzaklaştırması ve restart eski bilgiyi temizler. Rastgele ofsayt bonusu veya tuzak hareket parametresi yok. Orta uzaklaştırma teması muhafazakâr biçimde sekme kabul edilir; gerçek kasıtlı oynama/kurtarış sınıflandırmasının tüm fiziksel varyantları, görüş engelleme/rakibe topsuz müdahale ve hedef ofsaytlı hava pasında başka oyuncunun yarışabilmesi açık. 
Kontrollü testler: 10 durum ×2 yön=20; hedef pası loose, diğer ofsaytlı oyuncu, onside, taç/korner/aut, gerçek direk dalı, sentetik blok/kaleci sektirme sonrası loose, rakip kontrolü. Ek 4 durum ×2 yön=8; gerçek şut blok ve kaleci sektirme dalları sayaçla doğrulandı, hava topunda hedef dışı ofsaytlı kazanan, rakip kontrolü ve yeni pas sonrası eski işaret kalkması. 28/28 geçti, koordinatlar/uçuş süreleri kontrollü, tam fizik veya bütün IFAB durumları kanıtı değil. 
Normal maç ön regresyon: 8 motor çalıştırması, eski/yeni eşleşmiş 2 maç/grup, 1/1 taraf, güç75/75, 4-3-3; varsayılan seed826153+i*7919, yüksek çizgi90 ve ilk takım tuzak açık seed826154+i*7919. Skor/şut/refined xG tutarlılığı, pas sayısı ve enerji sınırı 16 takımda kontrol edildi. Sonuçlar: [{"ver":"old","name":"equal","goals":3,"shots":35,"xg":4.122344819564443,"offsides":0,"passes":446,"complete":374,"trap":0,"scores":[[2,1],[0,0]]},{"ver":"old","name":"trap","goals":5,"shots":37,"xg":4.422614277867039,"offsides":1,"passes":403,"complete":275,"trap":0,"scores":[[1,0],[2,2]]},{"ver":"new","name":"equal","goals":3,"shots":35,"xg":4.122344819564443,"offsides":0,"passes":446,"complete":374,"trap":0,"scores":[[2,1],[0,0]]},{"ver":"new","name":"trap","goals":4,"shots":36,"xg":4.18848028278375,"offsides":3,"passes":403,"complete":270,"trap":0,"scores":[[0,0],[2,2]]}]. Küçük örneklem; oynanış denkliği veya denge kesin kanıtı değil. engine.js değişti, app/index/worker cache12.30. Ana oyun değiştirilmedi; Pages tarayıcı doğrulaması bekliyor. Açık: tuzak etkinliği, topsuz ofsayt ihlalleri, müdahale risk/ödül, diziliş dengesi ve ana oyun entegrasyonu.

## V12.31 — sert müdahale risk/ödül ön kalibrasyonu (12 Aralık)
V12.30 kodu: temas dış sınırı23, doğrudan müdahale iç mesafe eşiği22+hardness*2 (20/22/24; fiili üst sınır dış temas23), başarı hazard çarpanı1+hardness*.24 (.76/1/1.24), faul hazard çarpanı1+hardness*.48 (.52/1/1.48). Faul önce değerlendirilir, kart şiddeti ayrıca hardness*.075 içerir. Çalım düellosu kazanımı ve çizgiye uzaklaştırma da toplam tackles sayacına girer; bu sayaç doğrudan kontrollü top kazanımı değildir.
Geçici ölçüm (yayına eklenmedi): contactSteps=faul hesabına ulaşan adım; tackleSteps=faul olmadan uygun doğrudan müdahale adımı; directTackle=başarılı doğrudan müdahale dalı, wideTackle=bu daldaki çizgiye uzaklaştırma; directTackle-wideTackle=anında kontrollü sahiplik. Adımlar bağımsız olay değildir. Seed693271+i*7919, 4 maç/ayar, 2/2 taraf, 75/75 4-3-3, rakip normal, diğer varsayılan. İlk takım temkinli temas672, uygun152, doğrudan1, çizgi0, toplam top kapma7, faul15,sarı3; normal515/150/8/2/8/19/2; sert434/71/4/1/7/28/3. Küçük örneklem; temas sayıları ve maç akışı farklı.
Aday: sadece pozitif hardness için doğrudan başarı çarpanı1.24→1.50 (aynı uygun durumda yaklaşık %21 göreli artış); normal/temkinli, faul/kart hesapları, düello ve top fiziği değişmez. A/B 2 bağımsız seed ailesi, 6 eski+6 aday/seed, 3/3 taraf, 75/75 4-3-3, ilk takım sert rakip normal, diğer varsayılan. 24 motor çalıştırması, aynı başlangıç seedleri, davranış değişince RNG ayrışabilir. İlk takım / rakip sırasıyla temas, uygun adım, doğrudan, çizgi, toplam top kapma, faul, sarı, kırmızı, kazanılan penaltı, şut, xG, gol:
seed564819 eski [998,322,14,3,18,43,11,0,0,61,7.9441,12] / [987,248,10,2,16,30,5,0,2,50,7.2679,6]; aday [865,277,14,3,17,41,9,0,0,59,7.6890,11] / [978,279,10,2,15,32,7,0,2,47,7.0338,4].
seed827491 eski [806,226,15,4,23,52,9,0,0,41,5.6200,8] / [961,196,11,1,21,39,7,0,0,56,6.0802,12]; aday [790,222,19,5,26,46,8,0,0,40,5.8270,7] / [872,196,11,2,20,35,6,0,0,53,6.0203,11].
İlk takım toplam doğrudan29→33, çizgi7→8, doğrudan sahiplik22→25, top kapma41→43, faul95→87,sarı20→17,kırmızı0→0; uygun adım548→499. Doğrudan/uygun adım %5.29→6.61 (betimsel, bağımsız deneme değil). Şut/gol/refined xG/pas tutarlılığı 48 takımda doğrulandı. Küçük olumlu işaret; galibiyet avantajı veya optimal taktik kanıtı değil. 20 maçlık ek çağrı süre sınırına takıldı, sonucu kullanılmadı. Bunun yerine gerçek yayın kodu adayında seed319731+i*7919, temkinli ve normal için 2 eski+2 yeni/ayar (8 çalıştırma, iki yönde), tüm dönen maç nesnesi birebir eşit. 12 tanı+24 A/B+8 regresyon=44 tamamlanan motor çalıştırması. Aday geçici kalibrasyon olarak demo engine.js'e alındı; app/index/worker cache12.31. JS syntax geçti. Tarayıcı ve daha geniş sert/normal/temkinli, farklı güç ve pres düzeyleri risk/ödül kontrolü açık; ana oyun değişmedi. Ofsayt tuzağı, topsuz ofsayt, diziliş dengesi ve entegrasyon açık.

## V12.31 ek teknik kontrol — pres, tempo ve ortak yorgunluk (12 Aralık)
Kaynakta pres; presçi sayısı/seçimi, koşu hızı, yüksek preste pas hattı kapatma ve enerji tüketimine; tempo; karar bekleme süresi, pas sapması, ileri pas puanı, orta saha desteği ve enerji tüketimine etki ediyor. Gerçek engine.js spatialMatch, validation, 75/75 4-3-3, rakip varsayılan, yalnız ilk takımın belirtilen ayarı farklı. İki seed ailesi 541291 ve 782163, i=0..3, her aile 2/2 saha tarafı. Pres20/50/80 ve tempo20/50/80 için 48 motor çalıştırması; iki taramanın normal ayarları aynı 8 senaryo tekrar, 40 benzersiz ayar/seed kombinasyonu. Ek pres80+tempo80 8 maç, toplam 56 çalıştırma, 48 benzersiz kombinasyon. Şut sayısı/gol/refined xG tutarlılığı, pas tamamlanma sınırı ve sonlu enerji 112 takımda doğrulandı; birleşik grupta enerji 0–100 sınırı ayrıca kontrol edildi. Bağımsız maç seedleri var, farklı ayarlarda eşleşmiş başlangıç koşulları, davranış değişince RNG ayrışır.
Birleşik sonuçlar ilk/rakip: gol, şut, xG, pas deneme, başarılı pas, top kapma, faul, maç başı ort enerji, enerji<65 oyuncu-maç toplamı:
Pres20: 11/9,67/96,9.8283/13.0145,980/917,832/780,15/35,30/46,74.8576/70.4450,0/4.
Pres50 = Tempo50: 8/10,63/73,7.4575/9.4536,990/935,822/795,20/28,44/43,71.5638/71.5911,4/2.
Pres80: 9/6,76/70,9.1772/8.9766,897/951,753/809,32/21,42/53,65.4044/71.6411,34/0.
Tempo20: 11/13,62/70,7.6232/9.0738,863/915,716/781,23/30,48/55,80.0666/72.6720,0/0.
Tempo80: 8/15,64/83,6.1631/9.6009,1002/966,845/821,22/21,49/43,64.0920/71.4395,49/0.
Pres80+tempo80: 11/9,80/67,9.1876/8.3258,963/910,794/758,14/23,46/43,58.7655/72.7405,74/0.
İki seed grubunda pres20→80 top kapma artar (7/12/17 ve 8/8/15), enerji düşer; toplam tackles doğrudan sahiplik ayrımını içermez. Pres geçici onay. Tempo yüksekken pas sayısı ve yorgunluk artıyor, pas isabeti azalmıyor ve xG avantajı görünmüyor; pas dağılımı, pas uzunluğu, baskı ve erken/geç devre etkisi kontrol edilmeden formül değiştirilmez. Yüksek pres+tempo enerji ciddi düşüyor, top kapma tek başına yüksek presin altında (32→14), fakat bu küçük örneklemde xG/gol çöküşü yok. Yorgunluk sayımı enerji<65 oyuncu-maç toplamı, aynı oyuncu farklı maçlarda yeniden sayılır. Sonuçlar yalnız bu güç/diziliş ve taktik kombinasyonlarında; optimum ayar iddiası yok. Sıradaki öncelik tempo avantajının erken/geç devre ve pas uzunluğu/baskı tanısı; ardından savunma çizgisi, pas tercihi, oyun anlayışı ve bunların karşılıklı etkisi. Yalnız günlük güncellendi; engine/app/index/worker ve ana oyun değişmedi. V12.31 tarayıcı doğrulaması ve önceki açık maddeler devam ediyor.

## V12.31 ek teknik kontrol — tempo devre ayrımı ve kontrollü pas (12 Aralık)
Geçici tanı kodu (yayına eklenmedi): devre sonunda halfPasses/halfComplete; açık oyun saha oyuncusu pas başlatmalarında devre, <145/≥145 saha birimi ve baskı<30/≥30 ayrımı, nominal sınırlanmış hedef sapması, pas uzunluğu, uçuş süresi, karar phase ve pozitif ileri mesafe toplamı; RNG çağrısı eklenmedi. Önceki tempo taramasının aynı 24 maç başlangıç koşulları (seed541291 ve782163, i=0..3, 2/2 taraf/aile, 4-3-3,75/75,rakip varsayılan,tempo20/50/80) yeniden çalıştırıldı. Bağımsız yeni örneklem değil. İlk takım 8 maç/ayar:
Tempo20: ilk/ikinci devre gol7/4, şut32/30, xG4.2312/3.3920, pas428/435, tamamlanan356/360, top kapma11/12; ilk devre sonu enerji86.5385%, maç sonu80.0666%.
Tempo50: gol5/3, şut34/29, xG4.5159/2.9416, pas493/497, tamamlanan410/412, top kapma13/7; enerji81.7613%/71.5638%.
Tempo80: gol3/5, şut30/34, xG2.6179/3.5452, pas524/478, tamamlanan449/396, top kapma11/11; enerji77.3511%/64.0920%.
İlk devre yüksek tempo daha fazla pas, daha düşük xG; ikinci devrede pas sayısı düşüyor, xG ilk devreye göre yükseliyor; yorgunluğun hücum üzerinde tek yönlü nedensel etkisi ispatlanmadı. Pas isabeti ilk/ikinci devre20:83.18/82.76,50:83.16/82.90,80:85.69/82.85. Devre tamamlanma farkları uçuş sınırında pas başlatma ve bitirme zamanları farklı olabilir. 
Kontrollü pas başlatma testi: tempo20/50/80 × enerji100/65 × rakip mesafe15/65 × pas mesafe80/180 saha birimi × 2 saha yönü ×32 eşleşmiş RNG=1536 uçuş başlatma. Tüm oyuncu özellikleri75, duran top yok, pasör/alıcının başlangıç hızı0, pasör x210, hedef aynı x ve ileri mesafede; diğer oyuncular uzakta, markör aynı y. RNG reset123, pas öncesi (imul(i+1,2654435761)^0x4183)>>>0. Ölçüm hedefe sapma ve nominal uçuş süresi, gerçek tamamlanma/varış değil. Her hücre64 örnek. Sıra (enerji,markör mesafe,pas mesafe): (100,15,80),(100,15,180),(100,65,80),(100,65,180),(65,15,80),(65,15,180),(65,65,80),(65,65,180).
Tempo20 sapma: 2.9808,7.2844,2.9299,7.2026,3.8936,9.5152,3.8271,9.4084. Süre: .4107,.8787,.4107,.8787,.4108,.8790,.4108,.8790.
Tempo50 sapma: 3.2470,7.9351,3.0205,7.4254,4.2414,10.3652,3.9455,9.6994. Süre: .3812,.8577,.3811,.8576,.3813,.8580,.3812,.8579.
Tempo80 sapma: 3.5133,8.5857,3.1111,7.6481,4.5892,11.2151,4.0639,9.9904. Süre: .3556,.8377,.3555,.8375,.3557,.8381,.3557,.8379.
Bütün 8 kontrollü durumda tempo20→50→80 sapma artışı ve uçuş süresi azalışı; baskı ve düşük enerjide sapma artışı. Örnek enerji100 baskı15 kısa pas tempo50→80 sapma +%8.2, süre -%6.7; uzun pas sapma +%8.2, süre -%2.3. Uçuş sapması ile maç tamamlanma oranı aynı metrik değil. Mevcut tempo hız/doğruluk/yorgunluk mekanizması beklenen yönde, hücum avantajı ve optimum tempo ispatlanmadı. Ek yapay hata/şut bonusu eklenmez; tempo temel mekanik geçici onay, karşı taktik ve oyuncu uyumu açık. Sıradaki savunma çizgisi 20/50/80, karşı karşıya, şut/xG, rakip ileri koşu, ofsayt ve top kazanma; ardından pas tercihi, oyun anlayışı, markaj ve hücum yönü. Yalnız günlük commit, engine/app/index/worker ve ana oyun değişmedi. V12.31 Pages tarayıcı doğrulaması ve önceki açık maddeler devam ediyor.

## V12.31 ek teknik kontrol — savunma çizgisi ve uzun pas etkileşimi (12 Aralık)
48 tamamlanan motor çalıştırması, seed621739 ve983147, i=0..3, her seed 2/2 fiziksel taraf, güç75/75, 4-3-3/4-3-3. İlk takım line20/50/80; rakip passing0 veya1; diğer ayarlar varsayılan, tuzak kapalı. 8 maç/grup, 6 grup. Her maç şut/gol/refined xG, pas tamamlanma sınırı ve 0–100 enerji kontrolü 96 takımda geçti. Geçici salt ölçüm: spatialSample .5s aralığında açık oyun saha top sahibi varken ikinci sondaki savunmacının kale çizgisine boylamsal uzaklığı; pas başlatırken saha oyuncusu açık oyun (duran top/korner hariç), len>145 uzun; ileri hedef>25 ve hedef ofsaytsız, uçuş iniş noktası pas anındaki ikinci sondaki rakipten >5 saha birimi ilerideyse behindPass. auditFinish ilk takım kontrolünü behindComplete olarak ölçer; bu metrik daha sonraki sahipsiz top kazanımı veya gerçekten çizginin arkasında top kontrolünü garanti etmez. Rastgele sayı tüketimi yok; kaynakta tanı değişikliği yayımlanmadı. Aynı seed başlangıcı, davranış ayrışınca RNG akışı farklılaşabilir.
Birleşik sonuçlar ilk/rakip, sırasıyla gol,şut,xG,pas,başarılı pas,top kapma,faul,karşı karşıya,ofsayt,maç sonu enerji, çizgi örnekleri/toplam derinlik (saha birimi), açık oyun uzun pas/ileri uzun pas, savunma arkası pas/ilk kontrol:
Rakip karma pas:
line20: gol10/12,şut64/94,xG8.7540/14.5537,pas946/870,başarılı792/729,top kapma26/21,faul30/52,karşı karşıya11/11,ofsayt0/0,enerji71.2400/71.6065,çizgi728/86921.4281 ve840/135437.0959,uzun269/237,ileri155/144,arka20/5,başarılı12/4.
line50: gol3/9,şut59/73,xG7.6527/9.4019,pas910/884,başarılı743/751,top kapma21/26,faul46/55,karşı karşıya7/10,ofsayt0/0,enerji72.9467/73.2688,çizgi761/116563.2172 ve823/129039.8890,uzun220/228,ileri119/120,arka11/22,başarılı4/15.
line80: gol11/4,şut91/49,xG11.1333/7.0106,pas924/883,başarılı724/660,top kapma22/14,faul47/40,karşı karşıya10/11,ofsayt1/0,enerji70.5805/71.4781,çizgi768/137185.0598 ve796/115305.4610,uzun281/265,ileri169/142,arka23/41,başarılı14/16.
Rakip uzun pas:
line20: gol11/13,şut73/94,xG8.3403/14.0973,pas1022/726,başarılı853/563,top kapma11/36,faul25/58,karşı karşıya6/6,ofsayt0/0,enerji70.7520/71.5943,çizgi642/78967.1976 ve879/141620.5617,uzun252/277,ileri129/149,arka27/7,başarılı22/4.
line50: gol12/4,şut72/62,xG11.9583/7.9533,pas958/749,başarılı781/591,top kapma20/16,faul49/51,karşı karşıya16/10,ofsayt1/0,enerji71.7567/72.1294,çizgi638/97651.6045 ve838/131261.5389,uzun310/302,ileri173/164,arka21/16,başarılı18/13.
line80: gol9/5,şut100/33,xG13.1526/3.2043,pas1022/739,başarılı822/511,top kapma13/18,faul31/59,karşı karşıya11/5,ofsayt3/4,enerji69.7431/71.3877,çizgi616/117966.2355 ve867/119182.7408,uzun302/332,ileri195/179,arka27/41,başarılı25/11.
Karma rakibe karşı ilk takımın ortalama çizgi derinliği 119.40/153.17/178.63 saha birimi, 105/580 dönüşümüyle 21.6/27.7/32.3m; gerçek örnekleme kaleci hariç varsayım değil, ikinci sondaki aktif rakip (kaleci dahil sıralama). Yüksek çizgiye karşı arkaya pas denemesi artıyor ama ilk kontrol yüzdesi düşüyor; rakip toplam xG iki seed grubunda da çizgi20→80 azalıyor, uzun pas bunu tersine çevirmiyor. Yüksek çizgi avantajının aşırı olup olmadığı açık, 8 maç/grup ve tek diziliş/güç ile kesin hüküm yok. Karşı karşıya sayısı karma rakipte 11/10/11, uzun rakipte6/10/5; beklenen artış doğrulanmadı. Sonraki öncelik savunma arkası uçuşları sırasında mevcut çizgi>60 geri koşu ve rakip ileri koşu/lead hedefi etkisini ayrı kontrollü incelemek, ardından pas tercihi, oyun anlayışı ve diğer taktikler. Motor katsayıları değiştirilmedi, yalnız günlük. Ana oyun ve Pages doğrulaması değişmedi.

## V12.31 ek teknik kontrol — yüksek çizgi geri koşu A/B (12 Aralık)
Mevcut kodda çizgi>60, açık pas uçuşu, şut/ofsayt/orta/kaleci uzun topu değil, savunma hattı oyuncusu, iniş noktası mevcut oyuncu derinliğinden en az12 birim geride ve yatay uzaklık<85 ise nominal konum hedefi iniş noktasının kale yönünde12 birim ötesiyle karıştırılır. Ağırlık w=clamp((line-60)/40,0,1)*.65; yatay hedef w*.5. Bu bir hız bonusu değil. Aday A yalnız .65→.30. Aday B orijinal .65 korunup w *= clamp((flight.t-.05)/.20,0,1), ilk .05 simülasyon saniyesinde özel hedef yok, .25s itibarıyla tam ağırlık; diğer hareketler aynı. Her iki aday geçici bellekte, yayına yazılmadı.
36 tamamlanan tam motor çalıştırması (12 eski +12 A +12 B; aynı eski kontrol B için yeniden kullanıldı). Her grup4 maç, 2/2 fiziksel taraf, güç75/75, 4-3-3, ilk takım line80, rakip varsayılan line50, ofsayt tuzağı kapalı. Seed621739 ve983147 rakip uzun pas (önceki taramayla aynı başlangıç), seed371429 rakip karma pas (bağımsız başlangıç). Şut/gol/refined xG ve pas sayısı 72 takımda doğrulandı. A/B rastgele başlangıçlar eşleştirilmiş, olay akışı ayrışabilir. Geçici ölçüm: lineRecoverySteps oyuncu-adımı, lineRecoveryFlights en az bir özel geri koşu gören pas uçuşu; behindPass/behindComplete önceki ölçümle aynı, gerçek çizgi arkasında kontrolü garanti etmez.
İlk/rakip gol,şut,xG,karşı karşıya,arka pas denemesi/ilk kontrol:
621739 uzun eski 4/3,54/18,6.7714/1.7280,7/3,13/13 ve19/5; A 5/1,44/23,5.7131/2.1540,9/4,9/8 ve26/12; B 9/1,57/10,6.7459/1.2515,9/0,14/11 ve19/2.
983147 uzun eski 5/2,46/15,6.3812/1.4763,4/2,14/12 ve22/6; A 8/3,48/21,5.9810/2.5189,6/5,16/15 ve24/13; B 6/5,49/20,7.2181/3.0594,6/6,12/10 ve22/10.
371429 karma eski 6/7,40/40,5.0435/4.4776,6/11,8/8 ve35/13; A 3/5,41/24,5.1144/3.3167,5/6,12/11 ve16/7; B 3/5,45/30,6.7101/3.7336,9/7,13/11 ve23/9.
A ilk iki grupta rakip şut33→44,xG3.2043→4.6729,arka kontrol11→25,karşı karşıya5→9; bağımsız karma grupta rakip şut40→24,xG4.4776→3.3167,arka kontrol13→7,karşı karşıya11→6. A tüm gruplarda rakip xG7.6819→7.9896, kontrol24→32, karşı karşıya16→15; etki tutarlı değil, reddedildi. B ilk iki grupta rakip şut33→30,xG3.2043→4.3109,arka kontrol11→12,karşı karşıya5→6; karma grupta şut40→30,xG4.4776→3.7336,arka kontrol13→9,karşı karşıya11→7. B tüm gruplarda rakip şut73→60, xG7.6819→8.0445, arka kontrol24→21, karşı karşıya16→13; reddedildi. A geri koşu uçuş/adım eski 68/951,82/1112,63/827; aday92/1247,72/1077,65/798. Bu sayılar bağımsız denemeler değildir.
Yüksek çizgi risk/ödül dengesi çözülmüş sayılmaz; özel geri koşunun tek neden olduğu kanıtlanmadı. Küçük örneklem ve bir diziliş/güç nedeniyle yapay risk/şut/gol bonusu uygulanmaz. Sıradaki çalışma kısa/karma/uzun pas tercihlerinin gerçek pas uzunluğu dağılımı, ileri ilerleme, isabet, rakip presle etkileşimi; sonra oyun anlayışı, markaj, hücum yönü. Yalnız günlük güncellendi; engine/app/index/worker ve ana oyun değişmedi.

## V12.31 ek teknik kontrol — pas tercihi ve rakip presi (12 Aralık)
48 gerçek motor çalıştırması, 6 grup×8 maç, seed683219 ve942731, i=0..3, her seed 2/2 fiziksel taraf, eşit75 ve 4-3-3, ilk takım passing -1/0/1, rakip press50/80, diğer varsayılan. 96 takımda şut/gol/refined xG, pas tamamlanma sınırı, sonlu 0–100 enerji kontrolü geçti. Geçici RNG tüketmeyen prefAudit, açık oyun saha oyuncusu pasları, duran top ve korner hariç; nominal hedef mesafesi saha ölçeği 105/580, kısa<15m, orta15–30m, uzun>=30m, ileri hedef>25 saha birimi (~4.53m), hedefin işaretli ileri mesafesi (geriye negatif), pasör baskı<30 saha birimi, ilk takım kontrolü ve çözülen pas. Bu metrikler kaleciyi/duran topu içermez; toplam pas isabeti tüm maç pasları. Topa sahip olma iki takımın sahiplik örneklerinin oranı, sahipsiz/ uçuş süreleri paydada yok. Nominal ilerleme gerçek topla alınan mesafe değildir. Başlangıç seedleri eşleştirilmiş, davranış değişince RNG ayrışabilir.
Özet (8 maç/grup, ilk takım; rakip değerleri opp): [{"press":50,"passing":-1,"passes":1055,"accuracy":84.83412322274881,"pos":53.98274703114497,"shots":66,"oppShots":56,"xg":8.939720000000001,"oppXg":7.72625,"goals":8,"oppGoals":7,"energy":72.4962125,"openN":949,"distance":15.584872497365646,"forward":45.41622760800843,"progress":3.0619083245521606,"short":541,"medium":326,"long":82,"pressureAccuracy":80.41543026706232,"pressureResolved":337},{"press":50,"passing":0,"passes":899,"accuracy":83.09232480533926,"pos":50.473890733474185,"shots":82,"oppShots":71,"xg":11.44953,"oppXg":8.9751,"goals":8,"oppGoals":13,"energy":71.555925,"openN":810,"distance":21.168280246913582,"forward":43.20987654320987,"progress":3.94912962962963,"short":259,"medium":380,"long":171,"pressureAccuracy":81.9620253164557,"pressureResolved":316},{"press":50,"passing":1,"passes":759,"accuracy":76.4163372859025,"pos":44.066465256797585,"shots":55,"oppShots":82,"xg":7.79044,"oppXg":11.46751,"goals":8,"oppGoals":11,"energy":71.30619999999999,"openN":651,"distance":26.937190476190477,"forward":46.39016897081413,"progress":6.0031643625192,"short":109,"medium":319,"long":223,"pressureAccuracy":74.46043165467626,"pressureResolved":278},{"press":80,"passing":-1,"passes":1084,"accuracy":86.34686346863468,"pos":54.66651682867899,"shots":59,"oppShots":67,"xg":8.216800000000001,"oppXg":7.44313,"goals":9,"oppGoals":8,"energy":72.0175375,"openN":962,"distance":16.57398232848233,"forward":44.802494802494806,"progress":2.8618097713097717,"short":476,"medium":404,"long":82,"pressureAccuracy":86.4306784660767,"pressureResolved":339},{"press":80,"passing":0,"passes":955,"accuracy":86.80628272251309,"pos":50.50446480343268,"shots":71,"oppShots":68,"xg":9.29527,"oppXg":8.05717,"goals":4,"oppGoals":6,"energy":71.03536249999999,"openN":860,"distance":21.172750000000004,"forward":46.27906976744186,"progress":3.359526744186047,"short":284,"medium":401,"long":175,"pressureAccuracy":85.62300319488818,"pressureResolved":313},{"press":80,"passing":1,"passes":808,"accuracy":78.34158415841584,"pos":47.646773410965544,"shots":50,"oppShots":90,"xg":6.23414,"oppXg":11.193539999999999,"goals":9,"oppGoals":9,"energy":70.70361249999999,"openN":697,"distance":26.593794835007174,"forward":47.20229555236729,"progress":5.499845050215208,"short":135,"medium":317,"long":245,"pressureAccuracy":78.0327868852459,"pressureResolved":305}].
Ham kayıt: her satır [rakip pres, pas tercihi, seed1 maç toplamları, seed2 maç toplamları, seed1 açık pas alt grupları, seed2 açık pas alt grupları]; maç toplamları [pas,başarılı,topa sahip süre, rakip sahip süre,şut,rakip şut,xG,rakip xG,gol,rakip gol,son enerji toplamı]; açık pas alt grupları sırasıyla baskılı kısa, serbest kısa, baskılı orta, serbest orta, baskılı uzun, serbest uzun; [başlatma,nominal uzunluk toplamı,ileri pas,ilk takım kontrolü,çözülmüş,işaretli hedef ilerleme toplamı]. Ondalıklar yuvarlatılmış: [[50,-1,[546,462,232.45,196.85,26,33,3.31114,4.44137,3,5,291.6794],[509,433,249.4,213.9,40,23,5.62858,3.28488,5,2,288.2903],[[90,799.817,32,75,90,98.484],[185,1820.428,65,171,185,21.425],[72,1527.899,38,56,70,377.593],[98,2097.123,57,87,97,553.394],[20,662.807,15,14,20,223.151],[25,852.089,18,22,25,213.893]],[[92,871.017,38,73,91,174.628],[174,1626.121,56,160,174,161.105],[54,1160.589,28,41,54,298.982],[102,2107.214,57,93,101,326.208],[12,425.97,10,12,12,172.974],[25,838.97,17,17,25,283.914]]],[50,0,[428,361,193.45,209.65,45,33,7.30201,3.89181,4,4,286.3824],[471,386,224.6,200.55,37,38,4.14752,5.08329,4,9,286.065],[[33,309.912,9,31,33,43.876],[80,805.439,26,71,80,132.79],[74,1677.169,39,61,73,414.62],[110,2516.263,45,95,109,387.602],[35,1203.69,22,29,35,386.864],[47,1673.232,24,40,47,209.135]],[[50,481.815,17,39,50,109.918],[96,937.391,31,86,96,151.982],[93,2156.553,48,75,93,505.644],[103,2217.553,44,97,103,284.06],[32,1111.006,17,24,32,265.793],[57,2056.284,28,42,56,306.511]]],[50,1,[380,294,182.8,228.15,32,38,5.71198,4.57799,5,5,283.8734],[379,286,181.85,234.7,23,44,2.07846,6.88952,3,6,286.5762],[[13,117.234,6,8,13,21.269],[27,245.784,12,25,27,33.738],[82,1889.003,34,63,82,462.742],[91,2125.009,38,77,91,358.492],[61,2493.363,42,45,61,741.265],[63,2506.087,28,47,63,428.201]],[[17,170.404,7,13,17,31.007],[52,493.821,20,48,52,106.716],[63,1481.721,37,47,63,486.863],[83,1885.838,35,72,83,416.881],[43,1833.576,23,31,42,441.008],[56,2294.271,20,31,53,379.878]]],[80,-1,[539,474,243.25,199.55,30,35,4.42346,3.85035,4,4,288.3797],[545,462,243.2,203.85,29,32,3.79334,3.59278,5,4,287.7606],[[86,861.575,39,76,86,157.846],[146,1382.905,48,138,146,116.281],[69,1401.158,36,59,69,204.193],[140,3030.362,65,123,137,413.778],[11,381.821,8,10,11,145.986],[29,981.846,16,24,29,205.913]],[[93,872.291,50,80,93,321.274],[151,1431.109,51,136,151,26.662],[70,1532.841,33,59,68,316.961],[125,2636.933,62,112,125,471.703],[12,401.958,7,9,12,104.151],[30,1029.372,16,20,30,268.313]]],[80,0,[475,413,211.2,225.95,37,39,4.66495,4.65998,1,4,283.1676],[480,416,224.3,200.85,34,29,4.63032,3.39719,3,2,285.1153],[[46,490.407,17,38,46,42.207],[96,1034.629,31,92,96,-56.308],[75,1686.297,40,66,75,353.996],[124,2808.47,62,110,124,510.038],[31,1101.405,20,29,31,291.448],[57,1999.434,26,47,56,180.613]],[[51,510.528,20,44,51,84.624],[91,916.63,34,87,91,76.324],[73,1669.582,39,58,73,380.687],[129,2901.791,57,117,129,316.48],[37,1309.441,24,33,37,441.683],[50,1779.951,28,39,49,267.401]]],[80,1,[400,314,194.7,212.7,26,46,2.71295,5.79031,4,4,284.0635],[408,319,198.1,218.9,24,44,3.52119,5.40323,5,5,281.5654],[[25,239.59,12,20,25,2.026],[46,453.903,15,43,45,-41.681],[71,1690.699,35,59,71,465.359],[94,2175.803,38,76,94,328.62],[53,2182.137,34,36,53,680.218],[60,2323.908,28,41,60,316.909]],[[33,312.463,14,26,33,60.052],[31,305.511,13,30,31,-15.254],[62,1404.889,31,50,62,394.041],[90,2053.558,36,73,88,306.865],[61,2500.964,42,47,61,844.418],[71,2892.45,31,52,70,491.819]]]].
Kısa pas hem normal hem yüksek prese karşı daha çok pas, daha yüksek pas isabeti ve daha yüksek sahiplik sağlar; uzun pas nominal uzaklık/ileri hedef mesafesini artırır, isabet düşer. Uzun pasın yüksek pres karşısında net hücum üstünlüğü doğrulanmadı. Küçük örneklem ve yalnız bir güç/diziliş; optimum taktik veya gerçek saha ilerlemesi kanıtı değildir. Pas tercihinin temel ayrımı geçici onay; risk/ödül geniş testlerde tekrar değerlendirilecek. Katsayılar korunur, tanı kaynakta yayınlanmadı. Sıradaki oyun anlayışı (defansif/dengeli/ofansif, karşı atak, konumsal denge ve yorgunluk). Yalnız günlük güncellendi; engine/app/index/worker ve ana oyun değişmedi.

## V12.31 ek teknik kontrol — beş oyun anlayışı (12 Aralık)
30 gerçek tam motor çalıştırması, seed746219,382917,917431, her seed için i=0,1 (1/1 fiziksel taraf); her mind -2/-1/0/1/2 için 6 maç; iki takım 75, 4-3-3, rakip dengeli, diğer varsayılan. Şut/gol/refined xG, pas tamamlanma sınırı ve sonlu 0–100 enerji 60 takımda doğrulandı. Geçici RNG tüketmeyen spatialSample tanısı: açık oyun saha oyuncusu top sahibiyken .5s aralığında top sahibinden başka aktif saha oyuncularının nominal kale çizgisine ortalama boylamsal uzaklığı (105/580 dönüşümü), top sahibinden >25 birim ileride olan takım arkadaşlarının sayısı. Örnekler pas/şut fırsatı sayısı veya bağımsız olay değildir; top konumu, ihraçlar ve maç akışı dağılımı değişir. counterShots mevcut 3s counterUntil içindeki şut (defansif 7s transition tercihi ile aynı pencere değil); exposedLosses kayıp anında rakip top sahibinin önünde en fazla4 savunmacı. 
Özet: [{"mind":-2,"shots":49,"xg":5.4678830000000005,"goals":6,"oppShots":66,"oppXg":6.658595,"oppGoals":5,"counterStarts":92,"counterShots":6,"counterGoals":0,"exposedLosses":8,"samples":580,"support":1.7844827586206897,"attDepthM":45.769780135255644,"energy":70.70094833333333},{"mind":-1,"shots":61,"xg":7.995131,"goals":5,"oppShots":59,"oppXg":7.117761,"oppGoals":8,"counterStarts":102,"counterShots":17,"counterGoals":2,"exposedLosses":5,"samples":558,"support":1.8136200716845878,"attDepthM":43.713612815165,"energy":70.63583666666666},{"mind":0,"shots":61,"xg":6.697887,"goals":10,"oppShots":52,"oppXg":6.030379,"oppGoals":5,"counterStarts":101,"counterShots":7,"counterGoals":2,"exposedLosses":4,"samples":592,"support":1.5692567567567568,"attDepthM":44.596582387290304,"energy":72.26390166666668},{"mind":1,"shots":50,"xg":5.414976,"goals":13,"oppShots":51,"oppXg":5.845537,"oppGoals":7,"counterStarts":98,"counterShots":6,"counterGoals":3,"exposedLosses":4,"samples":567,"support":1.6119929453262787,"attDepthM":45.09103627075351,"energy":71.90119666666668},{"mind":2,"shots":52,"xg":6.5437460000000005,"goals":9,"oppShots":46,"oppXg":5.679461,"oppGoals":5,"counterStarts":108,"counterShots":8,"counterGoals":1,"exposedLosses":2,"samples":545,"support":1.4513761467889907,"attDepthM":48.47197857323631,"energy":70.21311166666668}].
Ham kayıt her mind ardından üç seed toplamları: [şut,xG,gol,rakip şut,rakip xG,rakip gol,kontra başlangıcı,kontra şutu,kontra golü,exposedLosses,konum örnek sayısı,ileri destek toplamı,örnek ortalama derinlik toplamı,son enerji toplamı]: [[-2,[17,1.834636,2,21,2.126775,1,35,4,0,3,181,301,47072.8369,140.93066],[15,1.873878,3,21,2.463899,1,30,1,0,3,212,371,56083.2203,136.48329],[17,1.759369,1,24,2.067921,3,27,1,0,2,187,363,43481.6003,146.79174]],[-1,[21,3.150683,1,19,2.414244,3,42,11,0,0,179,320,40285.1738,137.78326],[23,3.112693,2,19,2.300892,2,33,4,1,1,195,363,48767.7833,140.14507],[17,1.731755,2,21,2.402625,3,27,2,1,4,184,329,45684.8872,145.88669]],[0,[22,2.657585,3,17,1.955541,1,39,4,2,1,191,323,47862.7854,144.60566],[14,1.643147,4,14,1.828923,2,32,0,0,2,198,341,47920.2822,144.34736],[25,2.397155,3,21,2.245915,2,30,3,0,1,203,265,50052.0041,144.63039]],[1,[12,1.712489,3,20,2.12644,2,31,0,0,2,186,302,46703.755,144.57058],[19,1.823884,6,16,2.352526,4,33,2,2,0,193,292,49489.8374,140.49331],[19,1.878603,4,15,1.366571,1,34,4,1,2,188,320,45031.5332,146.34329]],[2,[13,1.563927,4,19,2.854757,2,35,0,0,1,176,245,44512.6171,140.63479],[20,2.819289,3,14,1.573764,1,41,4,1,0,186,251,51862.6824,137.29854],[19,2.16053,2,13,1.25094,2,32,4,0,1,183,295,49548.4379,143.34534]]].
Defansif ayarda kontra şutu17/102, dengeli7/101; çok defansif6/92, ofansif6/98, çok ofansif8/108. Defansif kontra eğilimi açık ön bulgu, çok defansif aynı faydayı göstermiyor. Ofansif takım gol13 ama xG5.41/şut50, dengeli gol10 xG6.70/şut61; skor örneklem gürültüsü ile hareket mekanizması ayrılmalı. Çok ofansif ort takım arkadaşları daha ileride ama top sahibinin önünde destek sayısı daha düşük; savunmada exposedLosses monoton artmıyor. Oyun anlayışının konumsal/kontra ayrımı mevcut; ofansif hücum ve savunma riski dengesi henüz kesin onay değil. Tek güç/diziliş ve 6 maç/grup, karşı ayarlar test edilmedi; yapay şut/gol bonusu veya katsayı değişikliği yapılmaz. Sonraki aşama alan/adam markajı ve hücum yönü; ardından birleşik taktik denetimi ve gerekirse daha kapsamlı davranış tasarımı. Yalnız günlük güncellendi; engine/app/index/worker ve ana oyun değişmedi.

## V12.31 ek teknik kontrol — alan ve adam markajı (12 Aralık)
24 gerçek tam motor çalıştırması: ilk takım 4-3-3, 75/75; rakip 4-3-3 seed631729 ve912347 (8 maç/markaj), rakip4-4-2 seed475193 (4 maç/markaj); her seed i=0..3, 2/2 saha tarafı; ilk takım mark zone/man, rakip zone, diğer ayarlar varsayılan. Şut/gol/refined xG, pas tamamlanma sınırı ve sonlu 0–100 enerji 48 takımda geçti. Mevcut adam markajı nominal savunma hedefi yakınındaki rakibe doğru sınırlı konum ağırlığı ve ek enerji tüketimi içeriyor; bire bir sabit atama veya bütün saha boyunca takip değil. Geçici RNG tüketmeyen spatialSample: .5s aralıkla açık oyunda saha oyuncusu top sahibiyken diğer aktif rakip saha oyuncularının en yakın savunmacıya mesafesi, <25 saha birimi yakınlık oranı, savunma hattının boylamsal yayılımı; rakip spOptions/spSamples uygun merkez ileri pas seçeneklerinin örnek başına ortalaması. Bunlar bağımsız olaylar veya gerçek özel markaj hedefi ölçümü değildir, konum ve maç akışı değişir. Ham kayıt [seed,rakip diziliş,markaj,[gol,rakip gol,şut,rakip şut,xG,rakip xG,top kapma,faul,enerji toplamı,rakip oyuncu örneği,yakın örnek,mesafe toplamı,hat örneği,hat yayılım toplamı,rakip merkez pas seçeneği,rakip örnek]]: [[631729,"4-3-3","zone",[3,4,38,38,5.0655,5.3686,8,28,289.3647,3483,617,229949.9492,387,17299.5234,107,387]],[631729,"4-3-3","man",[11,2,46,19,5.5193,3.3085,17,27,278.1654,3474,715,237858.5119,386,15959.2786,128,386]],[912347,"4-3-3","zone",[8,9,37,30,3.4744,3.768,13,20,284.7073,3591,544,255436.7546,399,17112.6934,95,399]],[912347,"4-3-3","man",[9,2,48,22,5.6748,2.457,10,23,273.7627,3645,781,247983.5277,405,19449.682,112,405]],[475193,"4-4-2","zone",[6,8,29,36,2.9243,5.6168,11,20,287.0591,3627,495,250618.8417,403,15626.0283,138,403]],[475193,"4-4-2","man",[6,10,37,37,4.844,4.5842,14,22,282.2248,3465,659,235159.7594,385,17991.0023,167,385]]]. Özet: [{"f":"4-3-3","mark":"zone","matches":8,"goals":11,"oppGoals":13,"shots":75,"oppShots":68,"xg":8.5399,"oppXg":9.1366,"tackles":21,"fouls":48,"energy":71.759,"close":16.412213740458014,"avgGap":68.61559284704552,"backSpread":43.781446310432564,"oppOptions":0.25699745547073793},{"f":"4-3-3","mark":"man","matches":8,"goals":20,"oppGoals":4,"shots":94,"oppShots":41,"xg":11.1941,"oppXg":5.765499999999999,"tackles":27,"fouls":50,"energy":68.9910125,"close":21.0141873858688,"avgGap":68.24582660486024,"backSpread":44.76480480404551,"oppOptions":0.3034134007585335},{"f":"4-4-2","mark":"zone","matches":4,"goals":6,"oppGoals":8,"shots":29,"oppShots":36,"xg":2.9243,"oppXg":5.6168,"tackles":11,"fouls":20,"energy":71.764775,"close":13.647642679900745,"avgGap":69.09810909842845,"backSpread":38.77426377171216,"oppOptions":0.3424317617866005},{"f":"4-4-2","mark":"man","matches":4,"goals":6,"oppGoals":10,"shots":37,"oppShots":37,"xg":4.844,"oppXg":4.5842,"tackles":14,"fouls":22,"energy":70.5562,"close":19.01875901875902,"avgGap":67.86717443001443,"backSpread":46.7298761038961,"oppOptions":0.43376623376623374}].
Adam markajında yakınlık oranı her üç seed grubunda arttı ve maç sonu enerji düştü. 4-3-3 rakibe karşı rakip şut68→41, xG9.1366→5.7655, gol13→4; 4-4-2 rakibe karşı rakip şut36→37, xG5.6168→4.5842, gol8→10. Merkez ileri pas seçeneği her grupta azalmadı; hat yayılımı da tutarlı tek yönlü değişmedi. Yakın takip ve yorgunluk mekanizması geçici onay, adam markajı her koşulda üstün veya alan markajı zayıf sonucu çıkarılmaz; karşı oyun anlayışı ve diğer dizilişler açık. Küçük örneklem, aynı seed başlangıcı davranış değişince RNG ayrışabilir. Katsayılar değiştirilmedi; tanı yayına eklenmedi. Sırada hücum yönleri (sol/sağ/kanatlar/merkez/karma), fiziksel yön simetrisi ve pas/pozisyon dağılımı; ardından birleşik taktik ve canlı maç kontrolleri. Yalnız günlük, engine/app/index/worker ve ana oyun değişmedi.

## V12.31 ek teknik kontrol — beş hücum yönü (12 Aralık)
30 gerçek tam maç çalıştırması, seed731429,628317,917263, her seed i=0,1, her yön için6 maç, 3/3 fiziksel taraf. 75/75 4-3-3, ilk takım direction left/right/wings/center/mix, rakip karma, diğer varsayılan. 60 takımda şut/gol/refined xG, pas sınırı ve sonlu 0–100 enerji doğrulandı. Geçici RNG tüketmeyen directionAudit, açık oyun saha oyuncusu pası (duran top, korner, kaleci hariç), hedef oyuncu pas anında rakip yarı sahadaysa takım yönüne göre x<140 sol, x>280 sağ, arası merkez; x=team?420-target.x:target.x. Hedef bölgesi gerçek teslim konumunu garanti etmez. İlk takım kontrolü auditFinish ile ölçüldü; tamamlanmamış uçuşlar ayrı. Mevcut testing leftTime/rightTime/centerTime top bölgesi süresidir, sahiplik süresi değildir.
Ham özet her seed için [sol,merkez,sağ hedef pası; ilk gol/rakip gol; ilk şut/rakip şut; ilk xG/rakip xG; açık oyun orta]:
731429: left [64,57,3;2/3;20/16;2.1632/1.6494;10], right [3,59,61;5/1;17/15;1.8107/1.6623;7], wings [38,50,36;3/3;15/17;1.3888/2.6894;4], center [30,73,20;8/2;26/10;3.2027/1.7675;7], mix [47,72,39;3/2;17/14;1.7860/1.8149;19].
628317: left [50,46,12;1/3;20/20;2.9103/1.9111;6], right [3,56,69;3/1;17/19;2.1784/1.6923;8], wings [29,44,44;3/2;11/18;1.9034/2.1565;4], center [28,73,24;5/4;16/16;2.8012/1.5359;8], mix [27,83,30;2/5;23/15;2.8531/2.1728;13].
917263: left [64,65,9;5/1;18/19;3.0178/1.8454;10], right [6,51,65;3/1;18/14;3.3441/1.0994;8], wings [23,56,43;3/3;18/19;3.7125/1.8168;6], center [35,86,26;2/1;19/19;1.9213/2.0506;13], mix [46,59,42;1/5;13/21;1.7220/2.9202;11].
Birleşik ilk takım hedef sol/merkez/sağ: left178/168/24 (48.1/45.4/6.5%), right12/166/195 (3.2/44.5/52.3%), wings90/150/123 (24.8/41.3/33.9%), center93/232/70 (23.5/58.7/17.7%), mix120/214/111 (27.0/48.1/24.9%). Sol seçiminde 6/6 maç sol>sağ, sağ seçiminde 6/6 sağ>sol, iki fiziksel yönde de doğru; merkez seçiminde her maç merkez iki ayrı kanattan fazla. İki kanat toplam kanat oranı58.7%, karma51.9%, merkez41.3%. Açık orta26/23/14/28/43, toplam orta42/37/26/41/58. İki kanat genişliği çalışıyor ancak orta üretimi artmadı; taktik kalibrasyonu açık. İlk takım gol8/11/9/15/6, şut58/52/44/61/53, xG8.0914/7.3332/7.0047/7.9252/6.3611, rakip gol7/3/8/7/12. Küçük örneklem, tek güç ve diziliş; yön mekanizması geçici onay, üstün taktik veya simetrik galibiyet garantisi yok. Katsayılar korunur. Sonraki öncelik birleşik taktik risk/ödül denetimi, daha sonra canlı maç taktik değişikliği/oyuncu değişikliği/yorgunluk ve entegrasyon; yüksek çizgi, tempo hücum avantajı, ofsayt tuzağı, diziliş dengesi ve iki kanat üretimi açık. Yalnız günlük güncellendi; engine/app/index/worker ve ana oyun değişmedi.


## V12.31 — Birleşik taktikler ve savunma ayarları (12 Aralık)
11b7647, Node 24.24, testing=true, spatialMatch(i,settings,[75,75],seed,false,true), i=0,1 sonuçları takım sırasına döndürüldü. İki taraf 4-3-3, seed 381541/576821/834107, her eşleşme 6 maç. 15 eşleşme 90 tam maç. Ortak seed için saha tarafları ters. Farklı kararlar rastgele sayı akışını değiştirebilir.
Varsayılanlardan farklar: 0 ofansif mind 1 pres/tempo 85, 1 defansif mind -1 çizgi 20 uzun pas, 2 kısa pas merkez (top kontrolü ayrıca ayarlanmadı), 3 iki kanat tempo 85, 4 varsayılan, 5 adam markajı sert müdahale.
Tek hane: profil G B gol yenen şut xG rakip-xG faul sarı kırmızı açık-orta ort.son-enerji ort.topa-sahip-olma% pas-isabet%. Çift hane: iki profil, goller ve ilk profil xG farkı. s satırı profil ve seed bazında xG farkı.
```
0 12 9 35 26 315 40.104 29.949 220 62 2 133 53.65 43.5 83.28
01 10 6 7.51
02 6 10 -0.66
03 8 5 3.42
04 7 2 -0.15
05 4 3 0.04
0s381541 6.45
0s576821 1.53
0s834107 2.17
1 5 6 25 62 199 25.57 73.522 116 23 0 147 68.98 49.04 79.11
12 6 11 -8.5
13 5 16 -14.14
14 5 13 -8.65
15 3 12 -9.14
1s381541 -19.55
1s576821 -11.75
1s834107 -16.65
2 17 3 51 32 310 46.77 29.927 178 39 3 107 71.97 55.5 86.77
23 10 3 1.15
24 9 12 1.99
25 11 5 4.54
2s381541 8.43
2s576821 3.48
2s834107 4.93
3 13 6 32 35 267 39.237 31.46 153 37 1 83 62.61 46.84 83.08
34 3 6 -0.0
35 5 6 -1.8
3s381541 1.18
3s576821 3.76
3s834107 2.84
4 11 6 35 36 278 34.949 32.037 165 34 2 126 71.49 52.08 84.24
45 2 12 -3.9
4s381541 2.46
4s576821 1.56
4s834107 -1.11
5 14 6 38 25 298 38.911 28.645 220 57 5 156 70.03 53.04 84.03
5s381541 1.03
5s576821 1.41
5s834107 7.83
```
Ek kontrol: aynı seed ve taraflar, dengeli rakibe karşı 8 grup × 6 tam maç. Sırasıyla varsayılan, sadece defansif, sadece çizgi20, sadece uzun, defansif+çizgi20, defansif+uzun, çizgi20+uzun, üçü birlikte. Sütun çiftleri gol, şut, xG ve kontra şutu (test/rakip).
```
0 3 3 42 42 4.87 4.87 2 2
1 5 10 49 57 6.252 7.45 10 4
2 5 5 56 58 6.652 8.821 7 5
3 5 5 43 54 4.799 6.138 7 3
4 8 7 53 75 7.169 12.204 4 5
5 8 15 42 64 5.033 10.004 7 3
6 5 13 43 75 5.48 13.53 6 7
7 5 13 38 88 4.787 13.438 5 13
```
Son 6 tekrar ana test 1-4 ile tüm istatistiklerde aynı. Varsayılan eşleşmesi aynı seed ile ters etiketlendiği için simetrik. 90+48 çalıştırma; tekrarlar bağımsız örnek değil. Konum, süre, gol/isabet/şut, xG, pas ve son enerji kontrolleri geçti. JS sözdizimi geçti.
Kısa merkez 17 galibiyet ve +16,84 xG farkı, ofansif pres son enerji %53,65, sert adam markajı 5 kırmızı, kanatlar sadece 83 açık orta. Defansif üçlü her rakibe karşı negatif xG farkı. Çizgi20+uzun tek başına -8,05, üçlü -8,65. Küçük örneklem; kesin üstünlük veya neden kanıtlanmadı. Sıradaki: çizgi20/50 × uzun/karma, yeni seed ve başka dizilişte kayıp sonrası ikinci toplar, geri çekilme ve rakip şutları. Ardından diziliş dengesi, canlı taktik, oyuncu değişikliği, genel test, onayla entegrasyon. Önceki açık konular sürüyor. Yalnız günlük değişti. Tarayıcı/mobil doğrulaması yapılmadı.

## V12.31 — Çizgi ve pas etkileşimi, ikinci top ve geçiş (12 Aralık)
4727c27, Node 24.24, spatialMatch(i,settings,[75,75],seed,false,true), testing=true. Seed 138293,267491,413327,948719; i=0/1 ters saha, örnekler eşleşmiş. İki takım aynı diziliş (4-3-3 veya 4-4-2), rakip varsayılan, ilk takım çizgi 50/20 ve karma/uzun; 64 maç. Varsayılanlar eşitken aynı maçı ters etiketler. 138293 düşük/uzun dört maç ek ölçüm olmadan tekrarlanıp tüm takım istatistikleri ve skorlar birebir doğrulandı.
Geçici step gözlemi: duran top ve beklemede zinciri kes. Son kontrollü sahibi değişen açık oyun kaybı; geri kazanma/duruş öncesi 5 motor saniyesi içindeki rakip şutları say (bir kayıpta birden fazla olabilir). Uzun pas sonrası ilk kontrollü sahiplik ve özellikle loose aşamasından geçen alt kümesi. Derinlik kaleye boyuna metre, savunma 1–4. Satır anahtarı diziliş/all + çizgi + pas(0 karma,1 uzun). Sütunlar gol, yenen, şut, rakip şut, xG, xGA, rakip kontra şutu, rakip açık şut ve açık xG, rakip penaltı, uzun pas, izlenen uzun pas ve kazanılan, loose sonrası takip ve kazanılan, kayıp, hızlı rakip şutu, rakip kontrolünde ve kayıpta savunma derinliği, pas %.
```
4-3-3500 5 5 69 69 8.95 8.95 5 47 5.07 3 198 173 148 3 2 114 10 33.22 38.95 84.2
all500 10 10 138 138 16.1 16.1 17 93 9.65 4 361 300 236 6 2 226 24 33.1 40.48 84.9
4-3-3501 6 9 44 81 4.78 7.78 7 55 5.8 0 316 283 212 1 0 154 13 31.46 38.18 77.6
all501 12 19 111 144 10.88 14.64 17 96 9.62 1 494 427 313 1 0 283 28 31.79 38.83 80.6
4-3-3200 11 17 57 107 6.01 15.29 18 83 11.31 2 182 161 123 3 1 125 32 25.8 36.12 84.7
all200 20 35 117 203 12.82 27.85 30 160 21.08 4 337 285 215 9 4 232 63 26.77 37.34 85.8
4-3-3201 6 19 56 105 5.08 15.1 16 83 11.7 0 272 242 188 3 1 157 38 26.5 34.63 77.6
all201 17 31 108 203 9.83 27.78 31 160 21.57 1 474 414 302 5 1 284 66 26.6 35.56 81.3
4-4-2500 5 5 69 69 7.15 7.15 12 46 4.58 1 163 127 88 3 0 112 14 32.99 42.04 85.7
4-4-2501 6 10 67 63 6.1 6.86 10 41 3.82 1 178 144 101 0 0 129 15 32.11 39.61 83.6
4-4-2200 9 18 60 96 6.82 12.56 12 77 9.77 2 155 124 92 6 3 107 31 27.84 38.77 86.9
4-4-2201 11 12 52 98 4.74 12.67 15 77 9.87 1 202 172 114 2 0 127 28 26.71 36.71 84.7
replay OK
```
Her iki pas türünde ve dizilişte çizgi20 rakip şutlarını artırdı. Karma 138→203, uzun 144→203. Kayıp sayısı yakınken hızlı şut karma 24→63 uzun 28→66. Uzun pas kayıpları artırıyor, fakat önceki örneklemde şüphelenilen iki ayarın birlikte özel bir savunma cezası doğrulanmadı. Loose sonrası örnek çok az.
Yerel A/B: genel çizgi kayması (.65) korunup sadece ikinci bias negatifse sıfırlandı (pres dışı savunma ve ilk iki orta sahaya ek geri çekilme). 32 düşük çizgi maçı aynı koşullarda tekrarlandı.
```
4-3-3200 3 13 67 87 8.58 11.15 8 79 10.02 0 192 166 131 3 1 114 20 29.22 40.23 83.7
all200 9 34 126 175 14.33 22.2 18 149 17.59 3 349 280 210 7 2 213 42 29.02 39.29 85.3
4-3-3201 9 9 49 105 5.5 14.79 10 87 12.39 1 276 250 200 2 2 129 27 26.63 34.72 79.1
all201 22 25 109 210 11.48 28.26 30 159 20.83 3 484 421 325 8 7 260 62 27.72 35.78 81.6
4-4-2200 6 21 59 88 5.75 11.06 10 70 7.57 3 157 114 79 4 1 99 22 28.81 38.21 86.8
4-4-2201 13 16 60 105 5.99 13.47 20 72 8.44 2 208 171 125 6 5 131 35 28.84 36.83 83.8
```
Karma rakip şut 203→175 xGA 27,85→22,20; uzun 203→210 xGA 27,78→28,26. Tek başına tutarlı çözüm yok, aday alınmadı. 64+4+32=100 çalışma; JS sözdizimi, süre, koordinat, şut, gol, pas, xG ve enerji sınırları geçti. Mobil/tarayıcı testi yapılmadı. Sırada çizgi 20/35/50 için kayıp sonrası rakip şut mesafesi, şutör baskısı ve orta saha-savunma boşluğu, ardından diziliş dengesi. Sadece günlük güncellendi.

## V12.31 — Savunma çizgisi 20/35/50, şutör mesafesi ve hatlar (12 Aralık)
1e863bb, Node 24.24, spatialMatch(i,settings,[75,75],seed,false,true), testing=true. Seed 195721/354829/672173, i=0/1 tarafları ters. İki takım aynı formasyon 4-3-3 veya 4-4-2. İlk takım çizgi 20/35/50 ve pas karma/uzun, rakip varsayılan. 72 tam maç, çizgi başına 24, aynı ayardaki ters etiketler bağımsız değil. 195721 çizgi20 uzun pas 4 tekrar ölçümsüz birebir aynı skor ve iki takımın tüm stats alanları.
Ölçüm: restartKind olmayan şutlar (kontra dahil), vuruş anında metreye çevrilmiş gerçek konumlar. Hat farkı aktif orta saha ve savunma rol gruplarının ortalama y farkının mutlak değeri. Kayıp takibi önceki tanımla aynı; hızlı şut penceresi 5 motor saniyesi. Sütunlar: grup, rakip tüm şut ve xG, incelenen rakip şut ve xG, kayıp, hızlı şut, rakip sahipliğinde/kayıpta/şutta hat farkı, şutta en yakın kaleci dışı rakip ve en yakın savunma rolü mesafesi, kaleye uzaklık, en yakın saha oyuncusu >3 m olan şut, kaleye <16,5 m şut. pas0 karma pas1 uzun.
```
20 326 48.61 305 43.14 393 106 20.58 21.88 13.93 5.61 7.44 19.89 273 73
35 260 34.35 230 30.76 336 58 18.64 22.13 11.71 4.56 5.5 19.3 187 62
4-3-3/20 156 25.85 144 23.0 207 50 20.04 20.36 13.7 5.81 7.45 19.06 129 43
4-3-3/35 121 17.45 110 15.51 182 23 18.33 21.03 11.44 4.41 5.25 18.72 90 33
4-3-3/50 131 16.97 103 13.42 177 30 17.57 20.91 11.54 4.35 4.62 19.52 77 24
4-4-2/20 170 22.77 161 20.14 186 56 21.1 23.57 14.14 5.43 7.44 20.63 144 30
4-4-2/35 139 16.9 120 15.25 154 35 18.96 23.42 11.95 4.7 5.73 19.83 97 29
4-4-2/50 101 11.37 84 9.53 185 23 18.43 25.33 12.42 4.15 4.78 20.29 73 20
50 232 28.34 187 22.95 362 53 18.02 23.17 11.93 4.26 4.69 19.86 150 44
pas0/20 156 23.05 144 19.53 184 56 21.02 22.67 13.99 5.57 7.38 20.06 130 31
pas0/35 118 15.55 109 14.01 151 20 19.02 23.21 12.21 4.63 5.88 20.06 95 22
pas0/50 101 12.84 82 10.0 160 18 18.27 24.12 12.04 4.28 4.79 19.72 67 18
pas1/20 170 25.56 161 23.61 209 50 20.19 21.18 13.88 5.64 7.5 19.74 143 42
pas1/35 142 18.8 121 16.75 185 38 18.28 21.24 11.25 4.51 5.16 18.62 92 40
pas1/50 131 15.5 105 12.96 202 35 17.78 22.43 11.85 4.24 4.61 19.98 83 26
```
20 ve 50 arasında şut mesafeleri yakın, savunma rolü uzaklığı 7,44 ve 4,69 m. Hat farkı kayıp anında 20'de daha küçük, şutta daha büyük. Bu gözlem tek başına nedensellik kanıtlamaz.
Yerel aday: çizgi20'de genel çizgi kayması sadece pres dışı savunmacılarda top sahibine uzaklığa göre azaltıldı (uçuş/boş top hariç, clamp((dist-35)/55,0,1)), diğer kayma korundu. Aynı 24 koşul.
```
20 318 45.64 301 43.79 362 102 20.67 22.17 13.28 5.76 7.48 19.65 278 74
4-3-3/20 154 23.83 144 23.11 191 50 20.02 20.15 12.87 5.81 7.61 18.93 131 41
4-4-2/20 164 21.81 157 20.68 171 52 21.33 24.43 13.66 5.71 7.36 20.32 147 33
pas0/20 150 21.58 142 20.18 160 41 20.81 23.1 13.1 5.73 7.59 19.74 132 32
pas1/20 168 24.06 159 23.62 202 61 20.54 21.43 13.44 5.78 7.38 19.58 146 42
```
Aday reddedildi. Tüm şut 326→318 ve xGA 48,61→45,64 ancak incelenen şut xGA 43,14→43,79 ve en yakın savunma rolü 7,44→7,48 m. Uzun pas hızlı şut 50→61. JS syntax, süre, koordinat, şut/gol/isabet, xG, pas ve son enerji sınır kontrolleri geçti. 72+4+24 çalışma, motor ve ana oyun değişmedi. Tarayıcı/mobil denenmedi. Sırada diziliş dengesi, düşük çizgi için ayrıca şut öncesi baskı görevi ve alan paylaşımı incelenecek.

## V12.31 — 10 diziliş karşılaştırması (12 Aralık)
035268e, Node 24.24, testing=true, spatialMatch(i,settings,[75,75],seed,false,true), varsayılan taktikler, yalnız diziliş değişti. i=0/1 aynı seed, ters taraf ve sonuçlar doğru takıma geri eşlendi. İlk tur formationRows sırasıyla a<b her çift (sıfır tabanlı sıra k, seed=901273+7919*k), 45 çift, 90 maç, her diziliş 9 rakip, 9+9 saha. Her ikilinin tek başlangıç tohumu var; aynı tohumda kararlarla rastgele sayı akışı ayrışabilir.
Diziliş satırları: G B M, ikili toplamlar (kendi/rakip) gol, şut, xG, karşı karşıya, penaltı, kırmızı; xG farkı toplam ve iki fiziksel taraf. pairs satırları ilk takım için G B M, gol, şut, xG çiftleri ve xG farkı.
```
4-3-1-2 12 4 2 26 9 185 143 23.427 17.456 25 16 5 1 1 0 5.971 2.21 3.77
4-2-3-1 6 5 7 19 16 153 150 19.14 15.648 19 6 2 1 0 0 3.492 1.49 2.01
4-4-2 10 5 3 28 17 173 151 21.594 20.038 30 27 3 4 0 1 1.557 0.88 0.68
4-4-1-1 4 5 9 12 18 132 153 17.316 17.012 18 12 1 1 0 0 0.304 -1.12 1.43
5-3-2 5 5 8 16 22 165 143 18.15 18.708 27 12 1 6 0 0 -0.559 0.56 -1.12
5-4-1 8 4 6 18 17 123 141 14.754 15.36 11 9 2 0 1 1 -0.606 -1.4 0.79
3-5-2 6 8 4 30 24 172 168 20.715 21.545 30 40 2 1 0 2 -0.83 -0.71 -0.12
4-1-4-1 4 5 9 10 25 164 160 19.536 21.22 20 41 2 5 1 0 -1.684 -0.1 -1.58
4-3-3 7 4 7 23 21 148 151 16.706 19.484 18 22 1 3 0 1 -2.778 -0.83 -1.94
3-4-3 3 5 10 11 24 126 181 17.01 21.876 23 36 3 0 2 0 -4.866 -4.46 -0.41
pairs
3-4-3 5-3-2 1 0 1 2 2 9 32 1.234 4.076 -2.842
3-5-2 4-1-4-1 2 0 0 5 1 34 17 4.443 2.011 2.431
4-1-4-1 4-3-1-2 0 1 1 1 4 19 23 2.225 4.576 -2.351
4-3-3 4-3-1-2 1 0 1 2 2 11 26 0.81 2.544 -1.733
3-5-2 5-4-1 1 1 0 4 1 23 9 2.444 0.811 1.633
4-2-3-1 5-3-2 1 0 1 3 2 18 19 3.284 1.715 1.568
4-1-4-1 4-4-1-1 0 2 0 0 0 21 7 2.333 0.845 1.488
5-3-2 4-3-1-2 0 0 2 0 3 18 26 2.073 3.467 -1.394
4-3-3 5-3-2 0 1 1 1 2 12 17 0.941 2.332 -1.391
4-4-2 4-1-4-1 1 0 1 4 1 22 16 3.018 1.627 1.391
3-5-2 5-3-2 0 2 0 3 3 15 21 1.452 2.742 -1.29
3-5-2 3-4-3 1 1 0 5 3 19 15 2.013 3.248 -1.236
3-4-3 4-1-4-1 0 1 1 1 2 13 21 1.792 3.019 -1.226
4-4-1-1 4-3-1-2 0 1 1 1 2 22 18 3.594 2.388 1.207
5-3-2 5-4-1 0 1 1 2 3 12 20 1.095 2.205 -1.11
3-5-2 4-3-1-2 0 1 1 3 5 12 26 1.83 2.873 -1.042
3-4-3 5-4-1 0 0 2 1 4 11 19 1.316 2.291 -0.975
4-4-2 5-3-2 2 0 0 3 0 13 15 2.385 1.453 0.931
4-3-3 4-1-4-1 1 0 1 3 2 21 20 2.097 3.011 -0.914
4-3-3 4-4-2 1 1 0 7 5 25 20 3.719 2.831 0.887
4-2-3-1 3-4-3 1 1 0 4 0 23 19 2.785 1.987 0.798
4-2-3-1 4-3-1-2 0 0 2 0 2 15 14 2.144 1.372 0.772
4-4-2 3-5-2 1 1 0 3 2 23 17 2.637 1.883 0.754
5-3-2 4-1-4-1 1 0 1 3 3 17 18 1.534 2.278 -0.744
5-4-1 4-3-1-2 0 0 2 0 3 13 16 1.031 1.738 -0.707
4-4-2 4-2-3-1 1 1 0 4 2 17 17 1.529 2.194 -0.665
5-4-1 4-4-1-1 1 0 1 2 2 15 15 1.573 2.099 -0.526
4-4-2 4-4-1-1 2 0 0 4 1 22 14 2.438 1.925 0.513
4-3-3 4-4-1-1 2 0 0 4 1 13 12 1.541 1.035 0.506
3-4-3 4-3-1-2 0 1 1 1 3 14 19 1.491 1.952 -0.461
3-5-2 4-4-1-1 1 0 1 2 2 20 19 2.442 2.868 -0.426
3-4-3 4-4-1-1 1 0 1 1 1 12 14 1.091 1.446 -0.355
5-3-2 4-4-1-1 1 1 0 2 1 14 12 1.129 1.463 -0.334
4-3-3 3-4-3 1 0 1 1 1 14 15 1.806 2.122 -0.316
4-3-3 3-5-2 0 1 1 3 5 21 15 2.675 2.381 0.294
4-4-2 4-3-1-2 1 0 1 1 2 19 17 2.257 2.518 -0.262
4-4-2 3-4-3 1 1 0 2 1 20 18 2.488 2.727 -0.24
4-3-3 5-4-1 0 1 1 0 1 14 13 1.381 1.608 -0.227
4-2-3-1 3-5-2 1 1 0 3 1 17 17 1.68 1.827 -0.147
4-2-3-1 4-1-4-1 1 1 0 1 0 13 18 1.485 1.629 -0.144
4-3-3 4-2-3-1 1 0 1 2 2 17 13 1.735 1.62 0.116
4-2-3-1 5-4-1 1 0 1 3 2 19 12 1.871 1.813 0.059
4-2-3-1 4-4-1-1 0 1 1 1 3 18 17 2.076 2.04 0.036
5-4-1 4-1-4-1 2 0 0 4 0 10 14 1.43 1.402 0.028
4-4-2 5-4-1 1 1 0 2 1 17 12 2.012 1.991 0.022
```
İlk turda penaltı veya kırmızı içeren maçları dışarıda bırakan betimsel kontrol: 3-4-3 kalan 14 maçta şut 93/141 xG farkı -5,75; 4-3-1-2 kalan 12 maçta şut 116/89 xG farkı +2,12. Bu seçim sonuçları etkileyebilir.
Ek kontrol ayrı tutuldu: seed 274013,468791,815179,943091; her tohum için beş eşleşme çift taraf, 40 maç. Aşağıda aynı sütunlar.
```
4-3-1-2 11 6 7 26 17 231 155 27.763 17.193 22 21 3 2 2 1 10.57 3.96 6.61
5-3-2 9 1 6 19 16 151 117 17.903 12.683 35 6 0 2 0 1 5.22 2.45 2.77
4-4-2 5 4 7 10 18 131 149 16.475 20.139 26 16 3 4 1 2 -3.663 -1.01 -2.66
3-4-3 7 5 12 18 22 156 248 20.018 32.145 15 55 4 2 2 1 -12.127 -5.73 -6.4
pairs
3-4-3 5-3-2 2 0 6 5 11 44 90 5.14 11.755 -6.615
4-3-1-2 4-4-2 4 2 2 9 5 80 51 11.05 5.255 5.795
3-4-3 4-3-1-2 2 3 3 4 6 43 78 5.789 9.17 -3.38
3-4-3 4-4-2 3 2 3 9 5 69 80 9.089 11.22 -2.132
4-3-1-2 5-3-2 4 1 3 11 8 73 61 7.544 6.148 1.396
```
Ek eşleşmelerde karşı karşıya, penaltı ve kırmızı çiftleri, ardından seed sırasıyla ikişer maçlık xG farkı:
```
('3-4-3', '5-3-2') [3, 26, 1, 0, 1, 0] [-0.06, -2.08, -3.28, -1.19]
('3-4-3', '4-4-2') [6, 20, 2, 2, 0, 1] [-0.77, -0.01, -0.5, -0.86]
('4-3-1-2', '5-3-2') [3, 9, 1, 0, 0, 0] [0.0, 0.87, 0.3, 0.22]
('4-3-1-2', '4-4-2') [10, 6, 2, 1, 2, 0] [3.01, 1.29, 0.45, 1.04]
('3-4-3', '4-3-1-2') [6, 9, 1, 0, 1, 0] [1.44, -2.41, -1.43, -0.99]
```
3-4-3 özellikle 5-3-2 karşısında iki turda da şut üretiminde geride; ek turda karşı karşıya 3/26. 4-3-1-2 ek turda üç rakibe karşı pozitif xG farkında; genel üstünlük kararı için erken. 90+40 maç, JS sözdizimi, süre, koordinat, skor/isabet/şut, xG, pas, son enerji ve eşleşme kontrolleri geçti. Tarayıcı ve mobil test yapılmadı. Sırada 3-4-3 / 5-3-2 karşı karşıyalarının başlangıcı, savunma yerleşimi ve forvet bağlantısı, 4-3-1-2 üretim kontrolü; düşük çizgi ve önceki açık konular korunuyor. Yalnız günlük değişti.

## V12.31 — 3-4-3 kanat pası ve merkez savunması (12 Aralık)
b95caf2, Node 24.24, spatialMatch(i,settings,[75,75],seed,true,true), i=0/1; varsayılan ayarlar, seed 274013/468791/815179/943091. 3-4-3 ve 4-3-1-2 × 5-3-2 ve 4-4-2 toplam 32 tekrar. Geçici şut/pas ölçümü ve konumsal izleme açıkken eski 32 maçın bütün ortak istatistikleri ve skorları birebir eşleşti.
5-3-2'nin 3-4-3'e karşı 26 oneOnOne kaydının 18'i yerleşik, 8'i kontra. 18'inde en az bir stoper kale çizgisine boyuna daha yakın, dar şut koridoru dışında. Bu sayaç her zaman son savunmacının geçildiği anlamına gelmez. Şutörün son hedef olduğu, sahiplik değişimi veya sahipsiz top görülmeyen 23 pas izi (tamamı ≤2 motor sn), 18'i kanattan (merkezden yuvarlanmış yatay uzaklık ≥17 m), 14 orta saha→forvet, 12 havadan ve kanattan. Pas çıkarken hedefin en yakın stoperi ort.10,34 m, orta sahası 13,96 m, 5 m içinde stoper yok. 4-4-2'nin 20 kaydında 16 iz, 13 kanat, 13 havadan, stoper 9,95 ve orta saha 13,05 m. Tüm paslar için risk oranı değil.
3-4-3 vs 5-3-2 kanat forveti hedefe ulaşan pas/yakın teslim (kale merkezine <145 motor birimi) 307/2, merkez 183/19. 4-4-2 karşısında 316/5 ve 182/44. 4-3-1-2 aynı rakiplere karşı şut 73/61 ve 80/51, xG 7,54/6,15 ve 11,05/5,26. Ayrı hücum incelemesi gerekli.
Yerel aday: yalnız mevcut spatialCoverEnabled 3-4-3 alan markajı merkez korumasında !flight.loft koşulu çıkarıldı. İki rakip ve taraflar aynı. diag/air eski tohumlar kontrol/aday, fresh/changed yeni 132187,323659,538709,741217 kontrol/aday. Her blok 16 maç, ilk satır 3-4-3 ikinci rakip: gol, şut, xG, karşı karşıya, isabet, kafa, ortadan kafa, penaltı, kırmızı. Seed listelerinde rakip karşı karşıya ve xG değişimi.
```
diag
14 113 14.228 9 43 2 2 3 1
16 170 22.975 46 95 7 7 2 1
air
12 95 10.601 10 38 2 2 1 1
20 161 18.83 21 84 14 14 2 0
seedwise opp one and xa [(274013, 0, 0.53), (468791, -3, -0.54), (815179, -7, -2.85), (943091, -15, -1.28)]
fresh
11 94 10.652 4 43 1 1 1 1
32 158 21.504 45 92 6 6 3 1
changed
9 93 10.537 8 41 3 2 1 0
23 166 18.692 15 81 9 9 3 0
seedwise opp one and xa [(132187, -9, 0.25), (323659, -7, -0.97), (538709, -10, -1.61), (741217, -4, -0.49)]
```
Toplam 32+16+16+16=80 çalıştırma. Eşleşmiş 32 kontrol ve 32 aday: rakip karşı karşıya 91→36, xG 44,479→37,522 fakat kafa 13→23, şut 328→327; kendi xG 24,880→21,138. Yeni grupta 5-3-2 xG 9,83→10,29. Aday beklemede, sonraki adım kanat ortalarında kafa vuruşu ve stoper eşleşmesini incelemek, 3-4-3 forvet bağlantısını ayrı ele almak. JS syntax, süre, koordinat, şut/gol/isabet, pas, enerji, xG kontrolleri geçti. Yalnız günlük değişti, mobil ve tarayıcı testi yapılmadı.

## V12.31 — 3-4-3 açık oyun ortalarında stoper hedefi (12 Aralık)
b0fed1c; Node 24.24 spatialMatch(i,settings,[75,75],seed,true,true), i=0/1, ters taraflar, varsayılan ayarlar. İlk grup önceki 8 seed (274013,468791,815179,943091,132187,323659,538709,741217), 3-4-3 vs 5-3-2 ve 4-4-2. basex mevcut, airx önceki havadan pas adayı, targetx aynı adayda yalnız flight.openCross için stoper hedefindeki kaleye doğru 18 birim ofseti sıfırla. 32'şer maç, ilk iki modun 64 eski skor, takım istatistiği ve olay kaydı birebir aynı. Yeni grupta seed 201577,387403,613289,980069, rakiplere 4-3-1-2 eklendi, basev mevcut ve targetv yeni aday 24'er maç.
Mod rakip maç; iki takım için sırasıyla gol, şut, xG, karşı karşıya, açık orta, tüm kafa şutları; ardından rakip açık ortalarında hava mücadelesi aşamasına ulaşan, savunan saha oyuncusu 25 birim içinde olmayan, kafa şutu, savunmacısız kafa, alandaki toplam stoper sayısı, kendi orta çıkışlarında kutudaki kanat forveti toplamı. İlk zaman sayacında hold negatifken örnekler atlandığı için son iki sütun çıkarıldı.
```
basex all 32 25 207 24.881 13 191 3 48 328 44.479 91 147 13 102 82 13 12 16 11
basex 5-3-2 16 9 80 9.611 4 86 0 24 166 21.588 44 86 7 58 48 7 7 7 3
basex 4-4-2 16 16 127 15.269 9 105 3 24 162 22.89 47 61 6 44 34 6 5 9 8
airx all 32 21 188 21.138 18 193 5 43 327 37.522 36 165 23 137 37 23 6 99 5
airx 5-3-2 16 9 83 8.803 6 89 2 31 170 20.606 18 86 11 69 25 11 4 44 2
airx 4-4-2 16 12 105 12.335 12 104 3 12 157 16.916 18 79 12 68 12 12 2 55 3
targetx all 32 32 205 26.803 22 190 7 34 264 28.822 35 165 12 61 29 12 7 30 6
targetx 5-3-2 16 17 90 11.316 5 93 2 17 124 13.924 17 87 6 32 16 6 4 15 5
targetx 4-4-2 16 15 115 15.487 17 97 5 17 140 14.898 18 78 6 29 13 6 3 15 1
basev all 24 17 172 20.288 22 139 9 45 265 34.008 52 84 3 53 39 3 2 13 7
basev 5-3-2 8 2 48 5.167 3 52 2 16 92 11.614 21 39 1 23 16 1 0 8 2
basev 4-4-2 8 8 63 7.132 7 38 1 17 95 13.645 27 31 2 20 17 2 2 2 0
basev 4-3-1-2 8 7 61 7.988 12 49 6 12 78 8.749 4 14 0 10 6 0 0 3 5
targetv all 24 15 153 16.512 14 142 9 49 245 32.477 36 93 7 43 20 7 2 21 5
targetv 5-3-2 8 3 51 4.646 3 54 0 17 81 11.689 16 42 4 21 11 4 1 10 4
targetv 4-4-2 8 4 53 5.993 4 50 5 15 75 8.966 10 32 1 10 3 1 0 7 1
targetv 4-3-1-2 8 8 49 5.872 7 38 4 17 89 11.822 10 19 2 12 6 2 1 4 0
```
İlk grupta mevcut→airx 13→23 kafa, savunmacısız 12→6, savunma katılımlı 1→17. Boş kalan oyuncu artışı gözlenmedi. Hava mücadelesine ulaşan orta adedi arttı. targetx kafa 12; yeni örnekte ise 3→7, kendi xG 20,29→16,51 ve 4-3-1-2 rakip xG 8,75→11,82. Adaylar alınmadı.
Düzeltilmiş 24 basev tekrarında hold<=0, duran top/korner/uçuş/sahipsiz top hariç kontrollü 3-4-3 sahipliği 25241 adım, kanat forveti ceza alanı içi 382 oyuncu-adım. 49 gözlenen giriş (kontrol tekrar başladığında içeride olan da sayılır, kesintisiz koşu sayısı değil). Açık orta çıkışında en az bir kanat forveti ceza alanında 6/139 (5-3-2 2/52, 4-4-2 0/38, 4-3-1-2 4/49). 24 tekrarın skor, istatistik ve olayları aynı. Toplam 96+48+24 çalıştırma, tekrarlar bağımsız değil. JS syntax, süre, koordinat, skor/şut/isabet, xG, pas ve son enerji sınır kontrolleri geçti. Sonraki: ters kanat koşusunun zamanlaması, orta hedefi ve geri dönüş riski, savunmada orta öncesi paylaşım. Yalnız günlük güncellendi; tarayıcı/mobil test yapılmadı.

## V12.31 — 3-4-3 ters kanat koşusu ve ikinci top desteği (12 Aralık)
e90c1d2; Node 24.24, spatialMatch(i,settings,[75,75],seed,true,true), i=0/1, her iki saha yönü, varsayılan ayarlar. 3-4-3 vs 5-3-2, 4-4-2, 4-3-1-2. İlk grup seed 201577 387403 613289 980069, ctrl önceki 24 wing maçıyla istatistik ve olay bazında birebir. runfar: açık oyunda geniş bölgede top sahibi veya pas varışı (merkezden >68, kale çizgisine <245 motor birimi), ters kanat forveti hedefi merkezden 32 ters tarafa ve kaleden 62 öne, ofsayt çizgisi ve top dikkate alındı. Aktif kombinasyon koşusu korunur. shape ek olarak santrforu merkeze yakın ve top tarafındaki merkez orta sahayı ceza yayı civarına yöneltti. test eki yeni seed 157007 430693 701219 895133. Skor, hız ve yetenek katsayısı değişmedi.
Mod rakip maç; 3-4-3 gol/şut/xG/açık orta/ortadan kafa/ofsayt; rakip gol/şut/xG/kontra şut/kontra gol/karşı karşıya; açık orta çıkarken ceza alanında herhangi kanat forveti, ters kanat forveti, ters tarafta kutuda merkezden <85 ve ofsaytta olmayan ters kanat, ters kanada hedeflenen orta (kutu şartı yok), kutuda santrfor, ceza yayı çevresinde orta saha (merkezden <110 derinlik 92–155). Son iki sayı yerleşim göstergesidir, ikinci top kazanımı değildir.
```
ctrl all 24 17 172 20.288 139 6 3 45 265 34.008 33 3 52 6 3 1 4 20 47
ctrl 5-3-2 8 2 48 5.167 52 1 1 16 92 11.614 12 1 21 2 0 0 2 6 17
ctrl 4-4-2 8 8 63 7.132 38 0 1 17 95 13.645 10 0 27 0 0 0 1 2 9
ctrl 4-3-1-2 8 7 61 7.988 49 5 1 12 78 8.749 11 2 4 4 3 1 1 12 21
runfar all 24 26 164 22.995 123 5 1 28 259 34.968 46 6 58 25 21 17 23 29 51
runfar 5-3-2 8 7 44 7.159 36 0 0 12 95 14.468 20 4 29 6 5 5 8 9 16
runfar 4-4-2 8 12 71 8.879 51 4 1 5 89 11.081 17 0 17 11 8 4 5 12 20
runfar 4-3-1-2 8 7 49 6.957 36 1 0 11 75 9.42 9 2 12 8 8 8 10 8 15
shape all 24 18 148 17.358 150 5 2 43 261 33.829 45 4 45 25 24 23 23 38 67
shape 5-3-2 8 6 47 5.19 50 1 0 12 86 11.294 12 1 13 9 9 8 11 16 25
shape 4-4-2 8 4 53 6.705 52 1 0 16 90 11.834 21 1 22 7 6 6 10 12 21
shape 4-3-1-2 8 8 48 5.463 48 3 2 15 85 10.701 12 2 10 9 9 9 2 10 21
ctrltest all 24 24 176 23.109 148 7 3 30 256 34.605 33 4 49 6 2 1 2 23 60
ctrltest 5-3-2 8 8 56 7.246 44 2 1 10 90 13.576 12 1 22 0 0 0 0 6 14
ctrltest 4-4-2 8 9 58 7.832 54 1 1 9 90 12.05 13 1 18 1 0 0 1 5 19
ctrltest 4-3-1-2 8 7 62 8.031 50 4 1 11 76 8.98 8 2 9 5 2 1 1 12 27
runfartest all 24 24 168 20.502 139 7 0 44 256 35.257 42 6 59 19 17 17 25 21 49
runfartest 5-3-2 8 2 47 5.071 51 2 0 22 94 14.841 14 3 26 10 8 8 9 10 15
runfartest 4-4-2 8 9 59 6.996 45 1 0 11 88 11.028 18 1 18 4 4 4 10 8 19
runfartest 4-3-1-2 8 13 62 8.435 43 4 0 11 74 9.388 10 2 15 5 5 5 6 3 15
```
Seed bazında runfar−ctrl: kendi xG, rakip xG, rakip kontra şutu ve hazır ters kanat farkı.
```
201577 -2.19 1.48 3 3
387403 2.54 0.07 13 5
613289 1.59 -0.33 -1 4
980069 0.77 -0.26 -2 4
157007 0.06 0.37 -6 3
430693 -0.87 -0.18 1 5
701219 -3.72 -1.11 8 6
895133 1.92 1.56 6 2
```
48 eşleşmiş maç çifti: ters kanat kutuda 5/287→38/262, hazır 2→34, fakat ortadan kafa 13→12, kendi xG 43,397→43,497; kontra şutu 66→88, kontra gol 7→12. İlk grupta shape 45 kontra şutu ve 17,36 xG ile iyileştirmedi. Adaylar demoya alınmadı. Sonraki adım: koşuyu yalnız top güvenceye alındığında ve arkada yeterli destek varken başlatıp orta uçuşunda hedef takibi ve kayıp sonrası dönüşü ölçmek. 72+48 çalışma, eşleşmeler, JS syntax, süre, koordinat, gol/şut/isabet, pas, xG, son enerji sınırları geçti. Yalnız günlük değişti, mobil/tarayıcı testi yapılmadı.

## V12.31 — 3-4-3 kontrollü ters kanat koşusu ve top kaybında dönüş (12 Aralık)
ad9284f. Demo engine.js yerel kaynak ile birebir. Önceki ctrl ve runfar çıktıları tekrar kullanıldı (her biri 48). İki yeni aday aynı koşullarda 48'er tam maç. Node 24.24, spatialMatch(i,settings,[75,75],seed,true,true), i=0/1, 3-4-3 vs 5-3-2, 4-4-2, 4-3-1-2, varsayılan taktik. Aynı 8 başlangıç, bağımsız yeni tohum yok.
safe: Top sahibi rakip kale çizgisinden <240, yatay merkezden >72 birim, phase≥0,10 ve düelloda değilken; topun en az 45 birim arkasında en az beş saha oyuncusu, üç stoper ve en az bir merkez orta saha şartı. Ters kanat ofsayt çizgisini gözeterek arka direk bölgesine koşuyor. Son tetikten itibaren 1,5 sn içinde açık ortada hedefse iniş noktasını, değilse uzak taraftaki destek alanını takip ediyor. Bu sürede top rakibe geçerse pres dışındaki koşucuya 2 sn geri dönüş hedefi verildi. Hız ve sonuç bonusu yok.
prep: safe üzerine sadece kanada giden pas sırasında ön konumlanma eklendi. İniş yerinin en az 45 birim gerisinde beş saha oyuncusu varsa ters kanat merkeze yaklaşıyor ve kaleye en az 94 birim mesafede hedef alıyor. Arka direk koşusu için aynı kontrol şartları geçerli.
Sütunlar: mod rakip maç; kendi gol/şut/xG/açık orta/ortadan kafa/ofsayt/açık yakalanma; rakip gol/şut/xG/kontra başlangıcı/kontra şutu/kontra gol/karşı karşıya; orta çıkışında ters kanat ceza alanında/hazır/hedef. Hazır = ters tarafta ceza alanında, merkezden <85 ve ofsaytta değil. events = koşu, orta takibi adımları, dönüş tetikleri, dönüş adımları. Seed satırı ctrl farkı kendi xG, rakip xG, kontra şutu, hazır.
```
ctrl all 48 41 348 43.396 287 13 6 66 75 521 68.614 790 66 7 101 5 2 6
ctrl 5-3-2 16 10 104 12.413 96 3 2 24 26 182 25.189 293 24 2 43 0 0 2
ctrl 4-4-2 16 17 121 14.964 92 1 2 24 26 185 25.695 253 23 1 45 0 0 2
ctrl 4-3-1-2 16 14 123 16.019 99 9 2 18 23 154 17.729 244 19 4 13 5 2 2
runfar all 48 50 332 43.497 262 12 1 62 72 515 70.225 828 88 12 117 38 34 48
runfar 5-3-2 16 9 91 12.23 87 2 0 23 34 189 29.309 297 34 7 55 13 13 17
runfar 4-4-2 16 21 130 15.875 96 5 1 22 16 177 22.108 269 35 1 35 12 8 15
runfar 4-3-1-2 16 20 111 15.392 79 5 0 17 22 149 18.807 262 19 4 27 13 13 16
safe all 48 30 302 36.628 274 18 2 69 75 511 65.622 822 78 12 84 8 4 17
safe 5-3-2 16 5 85 8.634 98 7 1 29 28 168 24.571 283 27 3 36 2 1 5
safe 4-4-2 16 9 117 14.733 99 6 0 25 29 187 23.498 277 30 5 35 3 1 5
safe 4-3-1-2 16 16 100 13.261 77 5 1 15 18 156 17.553 262 21 4 13 3 2 7
events 8617 3461 234 8049
157007 0.17 -1.98 -2 2
201577 -2.59 0.83 4 -1
387403 -0.13 0.89 9 0
430693 -0.3 0.35 -1 -1
613289 -0.54 -2.48 0 0
701219 -5.45 -1.62 4 1
895133 1.75 2.01 -3 1
980069 0.33 -0.99 1 0
prep all 48 45 328 41.418 307 22 2 65 60 478 58.89 763 63 8 95 17 14 26
prep 5-3-2 16 10 90 11.15 110 5 0 27 15 148 18.363 268 18 3 35 5 4 13
prep 4-4-2 16 20 131 16.501 94 9 1 24 22 175 21.418 245 23 2 41 8 7 10
prep 4-3-1-2 16 15 107 13.767 103 8 1 14 23 155 19.11 250 22 3 19 4 3 3
events 8817 3638 238 8111
157007 -0.27 -1.68 0 4
201577 -3.47 1.77 4 -1
387403 1.0 -2.16 9 2
430693 -0.45 -0.87 2 0
613289 2.73 -1.95 -3 1
701219 -4.72 -2.36 -4 1
895133 1.56 0.09 -5 3
980069 1.64 -2.56 -6 2
```
Ayrı kontrol: 112919 502153 647147 966731, aynı protokol. 24 yeni ctrl ve 24 prepnew.
```
ctrl all 24 16 165 18.829 144 8 2 33 35 260 33.388 420 44 6 52 2 1 5
ctrl 5-3-2 8 3 58 6.18 58 2 1 14 15 86 12.196 141 12 3 24 1 0 2
ctrl 4-4-2 8 8 59 6.446 50 4 1 11 13 81 9.265 144 18 2 11 0 0 2
ctrl 4-3-1-2 8 5 48 6.203 36 2 0 8 7 93 11.927 135 14 1 17 1 1 1
prepnew all 24 16 161 18.793 144 5 0 31 50 273 37.218 414 36 7 65 8 7 15
prepnew 5-3-2 8 5 46 4.081 50 1 0 13 21 93 13.359 141 13 4 19 3 3 7
prepnew 4-4-2 8 3 57 7.289 54 3 0 13 21 101 14.26 128 12 3 29 3 2 7
prepnew 4-3-1-2 8 8 58 7.423 40 1 0 5 8 79 9.599 145 11 0 17 2 2 1
events 4278 1918 129 4262
112919 0.16 -0.07 2 0
502153 0.5 -1.77 -4 0
647147 1.11 2.01 -1 3
966731 -1.81 3.66 -5 3
```
İlk 48 koşulda safe hazır 4, xG 36,63, rakip kontra 78; prep hazır 14, xG 41,42, rakip kontra 63. Yeni 24 koşulda ctrl→prep hazır 1→7, rakip kontra 44→36 ama rakip xG 33,39→37,22, karşı karşıya 52→65, yenen gol 35→50. Özellikle 4-4-2 karşı karşıya 11→29. Kendi xG 18,83→18,79. 72 çift birlikte hazır 3/431→21/451 ancak üretim artışı doğrulanmadı. İki aday da beklemede, demo değişmedi. Sırada 4-4-2 karşısında kayıp sonrası ve yerleşik savunma anlarını ayırıp erken konumlanma ile dönüşü ayrı sınamak. 144 yeni motor çalıştırması. Ölçüm sayaçları çıkarılmış koşu bloğunda iki yön ve iki kanat için 24 izole kontrol geçti (eksik destek, erken faz, hedef, orta, dönüş süresi ve bitiş). JS syntax, süre, koordinat, gol/şut/isabet, pas, xG, son enerji sınırları geçti. Mobil/tarayıcı testi yapılmadı. Ana oyun değişmedi.

## V12.31 — 3-4-3 ve 4-4-2, erken konumlanma × dönüş (12 Aralık)
72ea644, engine.js SHA değişmedi. Önceki 112919/502153/647147/966731 sekiz maçında 4-4-2'nin karşı karşıyaları stok→tam aday 11→29. Şut etiketleri kontra 1→4, diğer açık oyun 10→24, duran top/korner 0→1. Motorun kontra süresi 3 sn. Diğer açık oyun etiketi savunmanın tamamen yerleştiğini kanıtlamaz. Önceki sohbet tablosundaki 110→110 yenen gol değişim göstermiyor.
Node 24.24 spatialMatch(i,settings,[75,75],seed,true,true), i=0/1 ters taraf, diğer ayarlar varsayılan. stock mevcut; plain kontrollü ters kanat koşusu ve orta takibi; early plain + kanat pası uçuşunda konumlanma; late plain + 2 sn geri dönüş hedefi; both ikisi birlikte. Geri dönüş kapalıyken hedef değiştirilmez, gözlem sayaçları korunur. İlk 12 seed önceki iki gruptan, stock 24, late 16, both 24 kayıt yeniden kullanıldı. 56 yeni maç bu matrisi tamamladı. Yeni 4 seed 163193/315131/582013/851267, her mod 8 ek maç. Toplam 96 yeni çalıştırma, 160 sonuç, 32 farklı eşleşmiş başlangıç (16 seed × iki yön).
Her blokta mod, maç, kendi gol/xG, rakip gol/xG/şut/kontra şut/kontra gol/karşı karşıya, kendi hazır ters kanat, rakip karşı karşıya ayrımı kontra/diğer açık oyun/duran top veya korner. Bloklar ilk 24, yeni 8, toplam 32. play 3-5 son kayıtlı kontra başlangıcından 3–5 sn sonra diğer açık oyun; other kalan. İkili satırlar ikinci eksi ilk rakip karşı karşıya farkı ve 16 seed içinde artış/eşit/azalış. Son 5 satır diğer açık oyun karşı karşıya, son 2 sn izlenebilir hedef pası, bunlardan geniş başlangıç/havadan/orta saha→forvet (örtüşebilir).
```
stock 24 25 21.41 39 34.96 266 41 3 56 0 4 48 4
plain 24 14 17.274 37 35.157 245 31 3 62 3 9 46 7
early 24 28 23.824 35 34.514 257 38 4 63 3 10 49 4
late 24 15 21.544 41 36.768 275 45 7 58 1 9 43 6
both 24 23 23.789 43 35.678 276 35 5 70 9 9 60 1
stock 8 9 6.903 13 10.117 89 5 3 13 0 2 11 0
play Counter({'other': 10, '3-5': 1})
plain 8 3 7.032 18 13.943 95 12 2 26 0 2 21 3
play Counter({'other': 19, '3-5': 2})
early 8 6 5.824 12 11.313 82 13 0 24 0 4 18 2
play Counter({'other': 17, '3-5': 1})
late 8 9 7.33 8 10.854 84 10 2 20 0 2 17 1
play Counter({'other': 17})
both 8 9 6.162 18 11.155 92 16 2 20 0 5 15 0
play Counter({'other': 15})
stock 32 34 28.314 52 45.077 355 46 6 69 0 6 59 4
plain 32 17 24.306 55 49.1 340 43 5 88 3 11 67 10
early 32 34 29.648 47 45.827 339 51 4 87 3 14 67 6
late 32 24 28.874 49 47.623 359 55 9 78 1 11 60 7
both 32 32 29.951 61 46.833 368 51 7 90 9 14 75 1
stock plain 19 9 4 3
plain early -1 7 2 7
late both 12 7 3 6
plain late -10 5 2 9
early both 3 6 3 7
stock 59 51 32 25 31
plain 67 61 42 34 48
early 67 54 38 24 39
late 60 52 36 28 33
both 75 63 47 34 40
```
Geri dönüş eklenince plain→late 62→58 ve yeni 26→20; early→both ilk 63→70 ve yeni 24→20. Tek neden dönüş denemez. Plain bile stoktan 19 fazla karşı karşıya veriyor. Stok→both 69→90 farkı kontra +8, diğer açık oyun +16, kalan -3. Yeni grupta hazır ters kanat tüm modlarda 0. Kalıcı değişiklik yok. Sırada plain içindeki koşu ile orta takibini ayırmak, özellikle genişten gelen son paslarda stoper mesafesi ve 3-4-3 top kaybı öncesi konumları değerlendirmek. Sözdizimi, eşleşme, süre, koordinat, isabet/şut/gol, xG, pas, enerji ve karşı karşıya olay toplamları kontrol edildi. Tarayıcı/mobil testi yapılmadı. Ana oyun değişmedi.

## V12.31 — 3-4-3 ters kanat koşusu ve orta takibi ayrı ölçüm (12 Aralık)
de87eba. Engine.js SHA öncekiyle aynı. Node 24.24 spatialMatch(i,settings,[75,75],seed,true,true), i 0/1, iki saha, varsayılan ayarlar, 3-4-3 vs 4-4-2. Önceki 16 seed: 112919,502153,647147,966731,157007,201577,387403,430693,613289,701219,895133,980069,163193,315131,582013,851267.
ref stok davranış, Run yalnız kontrollü koşu, chase yalnız açık orta takibi, duo ikisi. Erken konumlanma ve özel geri dönüş tümünde kapalı. Chase için de koşu uygunluk anı kaydedilir, orta öncesi hareket hedefi değişmez. Koşu şartları önceki safe ile aynı. Her mod 32 maç, aynı tohumla davranışlar değişince rastgele akış ayrışabilir. İlk ölçümde ref/Run için orta çıkış sayacı da kapanmıştı. ref için aynı skor ve takım istatistikleriyle eşleşen önceki sayaçlar, Run için düzeltilmiş tekrar kullanıldı. 160 çalıştırma, karşılaştırmada 128 sonuç, 32 tekrar ek örnek sayılmadı.
Mod, maç, kendi gol/xG, rakip gol/xG/şut/kontra şutu/kontra gol/karşı karşıya, hazır ters kanat, rakip karşı karşıya kontra/diğer açık/duran top veya korner.
shape: açık oyun kontrol değişimi sayısı, son kontrollü örnekte top gerisindeki saha oyuncusu ort., savunma-orta saha hat farkı m, stoperlerin yatay açıklığı m, kontroller arası süre sn, 4-4-2 genişten (merkezden ≥17 m) kale çizgisine ≤25 m ve merkezden ≤20,16 m hedefe çıkan pas sayısı ve hedefin en yakın stoper mesafesi m; ayrıca kontra dışı açık oyun karşı karşıyalarından önceki ≤2 sn içinde izlenen geniş çıkışlı pas sayısı ve hedefin en yakın stoper mesafesi m (son grupta yatay başlangıç yuvarlanır, hedef bölge sınırı yok). Ölçümler pasın çıkışında. Duran top, bekleme veya korner dizilimi kontrol takibini keser. attack: açık orta, ortadan kafa, ceza alanında ters kanat, ters kanada hedeflenen orta, takip adımı. Son satırlarda ikinci eksi ilk rakip karşı karşıya farkı ile 16 tohumda artış/eşit/azalış.
```
ref 32 34 28.314 52 45.077 355 46 6 69 0 6 59 4
shape 451 6.14 25.27 34.97 0.64 183 8.95 32 9.82
attack 177 7 1 7 0
Run 32 23 24.516 60 51.718 351 50 8 86 2 17 58 11
shape 458 5.88 25.32 34.93 0.66 206 8.74 41 10.4
attack 208 13 6 7 0
chase 32 23 30.649 40 39.003 319 38 1 63 2 6 55 2
shape 435 6.04 25.36 35.35 0.65 182 8.83 34 10.84
attack 208 6 5 9 2566
duo 32 17 24.306 55 49.1 340 43 5 88 3 11 67 10
shape 426 5.79 25.89 35.37 0.66 184 8.66 42 9.87
attack 205 13 4 11 2628
ref Run 17 8 2 6
ref chase -6 5 4 7
Run duo 2 7 2 7
chase duo 25 12 0 4
```
Takibe koşu eklenince 16 başlangıçtan 12’sinde rakip karşı karşıya arttı, toplam 63→88. Stoktan sadece koşuya geçişte kontralarda 6→17 fakat diğer açık oyunda 59→58. Yalnız takip xG 28,31→30,65 ve rakip xG 45,08→39,00, ancak gol 34→23, hazır ters kanat sadece 2. Hat farkı ve pas hedefi-stoper mesafesi ortalamaları tek başına nedeni açıklamıyor. Yalnız takip yeni seed ve farklı rakiplerle, özellikle şut bitirme ve top kaybı ile birlikte doğrulanmalı. Syntax, süre, koordinat, gol/isabet/şut, enerji, pas, xG, eşleşme ve olay toplamları geçti. Ref ve duo geçmiş kayıtlarla, Run tekrarları ilk çalıştırmayla tüm takım istatistikleri ve skorlarda aynı. Yalnız günlük değişti. Mobil veya tarayıcı testi yapılmadı.

## V12.31 — 3-4-3 yalnız orta takibi, dört rakipte bağımsız kontrol (12 Aralık)
c64d7c7, engine.js SHA aynı. Node 24.24 spatialMatch(i,settings,[75,75],seed,true,true), i 0/1 ters saha, 125821 294337 407633 569021 782141 937229 yeni tohumları, varsayılan taktik, 4-3-3 / 4-4-2 / 5-3-2 / 4-3-1-2. Her mod 48 maç, rakip başına 12; 96 tam çalıştırma. stock V12.31 hareket hedefleri; chase önceki yalnız orta takibi, uygunluk penceresi aynı 1,5 sn, erken koşu ve özel geri dönüş yok. Ölçüm aynı, takip edilen açık ortayı ve o anda takip edenin topun asıl hedefi olmasını uçuş başına bir kez sayıyor. Stokta bu iki sayaç kapalı; asıl hedef zaten motorun olağan pas takibini yapar.
Satırlar: rakip, mod, maç, 3-4-3 gol/şut/isabet/xG/açık orta/takımın kazandığı açık orta/ortadan kafa/penaltı/kırmızı, rakip gol/şut/xG/karşı karşıya/kontra şut/kontra gol, açık oyunda izlenen kontrol kaybı, takipli orta ve asıl hedef olduğu alt küme, ortalama şut mesafesi (m), şut başına xG. Kayıp ölçümü son kontrollü 3-4-3 sahipliğinden sonra rakibe geçen kontrol; duran top/bekleme/korner diziliminde iz kesilir. Tohum satırları chase−stock kendi gol/xG, rakip gol/xG/kontra şut. identical iki takımın tüm kayıtlı istatistikleri eşit olan çift sayısı.
```
all stock 48 42 320 160 40.326 280 134 16 5 1 68 476 66.623 111 68 10 688 0 0 20.9 0.126
all chase 48 44 338 190 45.156 270 124 15 8 1 85 505 65.03 107 70 14 727 226 9 20.33 0.1336
4-3-3 stock 12 13 101 56 14.085 62 37 4 2 0 21 111 17.489 34 11 3 170 0 0 20.67 0.1395
4-3-3 chase 12 19 114 67 16.937 66 40 5 4 0 21 115 16.447 32 15 2 173 56 5 19.87 0.1486
4-4-2 stock 12 15 80 41 10.43 65 33 5 1 1 15 125 20.169 33 20 1 168 0 0 20.36 0.1304
4-4-2 chase 12 11 88 50 11.302 66 36 5 1 1 19 136 18.319 30 22 3 178 54 2 20.28 0.1284
5-3-2 stock 12 6 62 28 6.475 72 23 2 0 0 20 135 18.173 34 25 4 179 0 0 21.33 0.1044
5-3-2 chase 12 7 59 32 6.928 72 20 0 1 0 23 122 16.916 29 12 4 191 59 1 20.38 0.1174
4-3-1-2 stock 12 8 77 35 9.337 81 41 5 2 0 12 105 10.791 10 12 2 171 0 0 21.4 0.1213
4-3-1-2 chase 12 7 77 41 9.99 66 28 5 2 0 22 132 13.348 16 21 5 185 57 1 21.01 0.1297
125821 -7 -0.695 7 0.232 -2
294337 2 1.527 0 0.837 3
407633 1 1.593 0 -3.328 -11
569021 1 1.515 8 0.284 7
782141 8 -0.149 1 0.244 4
937229 -3 1.039 1 0.137 1
identical 0
```
Toplam şut isabeti %50→%56,2. Penaltı sayısı 5→8, kontra ve duran top dışı openXg 30,71→30,18 (251→245 şut). Rakip isabet 258→272, kaleci kurtarış 190→187. Yenen gol 68→85 ancak xGA 66,62→65,03; kalıcı etki çıkarılamaz. 4-3-1-2 karşısında rakip şut 105→132, kontra şut 12→21, xGA 10,79→13,35. Orta takibi dört rakipte de izlenen kayıpları artırdı ve ortadan kafa 16→15. Aday kabul edilmedi. Bu turu kapat, sonraki öncelik 4-3-1-2 üretimi ve 3-4-3 karşısındaki merkez bağlantıları; sonra canlı taktik ve değişiklik testleri. JS syntax, süre, konum, skor/isabet/şut, pas, enerji, xG, eşleşme, orta takip ve karşı karşıya toplamları geçti. Yalnız günlük güncellendi, tarayıcı/mobil testi yok. Ana oyun değişmedi.

## V12.31 — 4-3-1-2 forvet arkası ve 4-4-2 karşılaştırması (12 Aralık)
b6c9f57, engine.js uzak kaynak ile birebir. Node 24.24, testing=true, spatialMatch(i,settings,[75,75],seed,false,true), i=0/1 iki saha. Dört başlangıç 141233/361213/605177/873239, rakipler 3-4-3, 4-3-3, 5-3-2, 4-2-3-1, varsayılan taktikler. Her diziliş için 32 maç. Aynı başlangıç koşullarında farklı hareketler rastgele akışı ayrıştırır. Forvet arkası 4-3-1-2'de motor dizini 8.
Geçici ölçümde ilk iki çalıştırmada şut sırasında son pas kaydı erken sıfırlandı. Düzeltilen ölçümde yeni pas başlatılırken sıfırlandı, şutta korundu. İlk iki turdaki son pas verileri kullanılmadı. Üç tur 64'er maçta standart istatistikler ve skorlar birebir, ayrıca 141233 ile 3-4-3'e karşı ölçümsüz 4 tekrar aynı. Tekil test 64, tekrarlar ayrı örnek değil. JS sözdizimi, süre, koordinat, şut/isabet/gol, pas, xG, enerji ve eşleşme kontrolleri geçti.
Sütunlar diziliş, rakip, maç, galibiyet, beraberlik, çiftler halinde kendi/rakip gol, şut, xG, karşı karşıya, penaltı, kırmızı. Sonra duran top ve korner düzeni dışı şut, xG, forvet şutu, orta saha→forvet pas denemesi, hedefe ulaşan, teslimden sonraki 2 motor saniyesinde şuta giden; forvet arkası pas denemesi, isabet, aldığı pas, forvete isabet, şut, şut xG, pası sonrası şut ve xG. Paslar kaleci hariç doğrudan hedefe ulaşanlar üzerinden. Son satırlar başlangıç bazında xG farkı ve takım isabet, openXg, openShots, izlenen pas sonrası şut.
```
4-3-1-2 all 32 13 9 32 26 311 226 37.345 24.26 42 14 8 2 3 2 240 27.268 145 887 757 76 467 430 501 374 79 9.981 54 5.742
4-3-1-2 3-4-3 8 2 5 7 5 82 42 10.179 4.652 16 1 3 0 1 0 61 7.151 39 187 159 24 91 84 96 73 17 2.064 14 1.675
4-3-1-2 4-3-3 8 4 2 10 8 87 62 11.858 6.759 14 4 3 0 0 1 73 8.965 45 214 186 23 108 101 119 87 26 3.77 19 1.983
4-3-1-2 5-3-2 8 3 0 7 10 80 70 7.182 7.246 5 8 0 1 0 0 56 5.409 33 241 216 18 146 133 158 122 17 1.714 13 1.321
4-3-1-2 4-2-3-1 8 4 2 8 3 62 52 8.126 5.603 7 1 2 1 2 1 50 5.742 28 245 196 11 122 112 128 92 19 2.434 8 0.763
4-4-2 all 32 16 7 43 28 282 261 35.732 28.941 48 25 6 2 1 3 216 27.357 166 899 749 105 0 0 0 0 0 0 0 0
4-4-2 3-4-3 8 6 1 14 4 78 59 11.747 6.199 21 3 4 1 0 0 59 7.711 50 209 179 31 0 0 0 0 0 0 0 0
4-4-2 4-3-3 8 3 2 8 9 74 64 9.876 7.736 12 8 1 0 0 1 56 7.889 37 219 178 23 0 0 0 0 0 0 0 0
4-4-2 5-3-2 8 4 1 15 11 76 74 9.088 7.468 9 9 1 0 1 2 63 7.651 46 212 176 30 0 0 0 0 0 0 0 0
4-4-2 4-2-3-1 8 3 3 6 4 54 64 5.021 7.538 6 5 0 1 0 0 38 4.106 33 259 216 21 0 0 0 0 0 0 0 0
4-3-1-2 by seed 1.939 3.367 3.837 3.942
onTarget,openXg,openShots,diagfed 125 20.455 179 188
4-4-2 by seed -0.818 -0.138 6.839 0.908
onTarget,openXg,openShots,diagfed 129 23.386 188 184
```
4-3-1-2 forvet arkası 374/757 orta saha→forvet isabetinin kaynağı, 79 şut ve 54 doğrudan şut öncesi pas. Takım 311 şut ancak 125 isabet, 4-4-2 ise 282 şut ve 129 isabet. Daha fazla şut üstün bitiricilik göstermiyor. 4-3-1-2 tüm başlangıçlarda pozitif xG farkı, 5-3-2 eşleşmesinde yaklaşık denk xG. Farkın büyük kısmı rakibe daha az şut ve xG vermekten geliyor. Sınırlı örneklem, dizilişe özgü güç değişikliği yapılmadı. Sırada canlı taktik değişimi (mevcut arayüz, anlık uygulanma, skor/süre/enerji ve konum sürekliliği), sonra oyuncu değişiklikleri. Yalnız günlük değişti. Mobil/tarayıcı testi yapılmadı, ana oyun değişmedi.

## V12.32 — Canlı taktik ve diziliş değişikliği (12 Aralık)
V12.31 arayüzünde 20. saniyede 4-3-3 → 5-3-2 denemesinde 2–10 indeksli dokuz oyuncunun bx/by temel konumu önceki dizilişte kaldı. Roller değişiyor ama bazı hareket ve yeniden başlama konumları eskiydi.
engine.js applyLiveTactic, index.html iki takım için 20 ayarı bağlar. Dizilişte temel konumları yönlerine göre günceller. Fiziksel konum, hız, rol indeksi ve maç durumu korunur. Sonraki hareket kararı yenilenir. Diziliş değişiminde veya tuzak kapandığında o takımın etkin tuzağı iptal edilir. Pas anında kaydedilen ofsaytlar korunur. Formasyon slotuna aynı oyuncu indeksi atanır, mevki optimizasyonu yapılmaz. index/app/worker cache 12.32.
Node 24.24, sahte DOM, gerçek HTML olayları ve motor, seed 41/77/131/151, .05 adımlı 4 tam maç. İki takımda 10 formasyon ve diğer 9 ayar, duraklatma, pas uçuşu, duran top, devre sonrası, yeniden başlama ve kırmızı kartlı oyuncu durumunu koruma kontrolleri geçti. Değişim anında fiziksel durum, skor, süre, istatistik, enerji korundu. Skorlar 3-0,1-3,2-1,1-2. JS syntax geçti. İlk testte pasın içindeki oyuncu referanslarının temel koordinatları ve santrayı yapanın merkez yerleşimi için kontrol düzeltildi. Yerel Chromium yürütülebilir dosyası eksik; tarayıcı, mobil ve Pages doğrulaması açık. Ana oyun değişmedi. Sırada canlı oyuncu değişiklikleri, enerji ve değişiklik kısıtları.

## V12.33 — Canlı oyuncu değişikliği (12 Aralık)
a3d8f71 üzerine. Demo her iki takım için 7 yapay yedek (#12–18, bir kaleci), takım başına 5 değişiklik. Ana oyundaki worker/preview.mjs 5 sınırını kullanıyor. Kaleci sadece kaleciyle, diğerleri saha oyuncularıyla. Çıkan geri dönmez, giren tekrar çıkarılabilir. Başlamamış veya bitmiş maç, kırmızı kart ve geçersiz seçim korunur. Her takım için tek iptal edilebilir sıra, süre ilerlerken ilk hold veya setPiece durumunda, top uçuşta, sahipsiz veya düelloda değilse uygulanır. Devre arası dahil. Son düdükte bekleyen iptal. Yedekler ayrı rastgele sayı akışıyla üretilir, pozisyon etiketi özel güç bonusu sağlamaz. Simülasyon testlerinde yedek üretilmez.
engine.js: duran top referansları ve saha slotu korunur. Yeni forma, kendi 8 özelliği, türetilmiş hız/bitiriş/savunma/pas, %100 enerji, sıfır kart ve pres yükü. render ve gol yazısı forma numarasına bağlı. index/app: saha altındaki panelden seçim, özet özellikler, kalan hak, geçmiş, iptal. Tüm JS cache etiketleri 12.33.
Node 24.24 sahte DOM, syntax, seed 41/77/131/151. İlk uygulamada yedek üretimi rastgele akışı değiştirdi, ayrı akışla düzeltildi. Son 4 değişikliksiz taktik koşusu V12.32 skorlarıyla aynı 3-0/1-3/2-1/1-2. 4 tam değişiklikli koşu 0-0/2-0/1-4/5-0, her takım 1 saha ve 1 kaleci değişikliği. Sınır, iptal, beklemede ihraç, yeniden giriş, kaleci ayrımı, bitiş, özellikler, enerji ve sıfırlama kontrol edildi. Tarayıcı ve fiziksel mobil doğrulama açık (yerel Chromium çalıştırılabilir dosyası yok). Ana oyuna bağlanmadı. Sırada genel son testler, mobil inceleme ve entegrasyon öncesi kullanıcı onayı.

## V12.33 — Genel kontrol ve ana oyuna hazırlık (12 Aralık)
Demo e24f7d6, ana oyun salt okunur e8f2ecc98118cf42fd9f3aef336e1ec0f8537894. Demo sürümü ve oynanış aynı. Node 24.24, sahte DOM. 20 maç, 10 diziliş, 65/75/85 seviye, .05 s, 300 s, her maç iki takımda ikişer taktik değişimi ve beşer oyuncu değişikliği (kaleci dahil). 200/200 uygulandı, 0 bekleyen, 8 kırmızı, 316 şut, 56 gol. Yeniden çalıştırılan 20 maçın raporları aynı (ek örnek değil). Süre, skor, enerji, sonlu konum, şut/isabet, pas, xG, numara tekilliği ve sıra kontrol edildi. Komutlar: node checks/live-match.cjs ve node checks/kickoff.test.mjs.
checks/kickoff.mjs sadece yerel başlangıç verisi ön kontrolü. Ana worker/world-seed, position-fit, live-session, live-actions, tactics ve lineups alanları incelendi. Gerçek kadro veya sunucu bağlantısı yok. 10 SLOTS dizilişi ve ana attributes fonksiyonuyla üretilen örnekler, 8 saha + 8 kaleci alanı ve taktik dönüşümü denendi. Eksik on bir, eksik numara ve kaleci slotu raporlanır. Geçersiz kimlik/tekrar, geçersiz forma, eksik özellik ve taktikler test edildi.
Açık: Ana oyunun oyuncu kimliği kalıcı, forma numarası boş olabilir. Demo forma numarası kullanıyor. Ana oyun eksik kadro, pozisyon uyumu, ihraç, hükmen sonuç ve rol atamalarını yönetiyor. Ana canlı komut dakika 1–89 arasında doğrudan uygulanıyor, demo ilk duraklamada. Diziliş geçişinde ana oyun otomatik yeniden sıralıyor, demo slotu koruyor. Resmî saatin, skorun ve ödüllerin tek yetkilisi sunucu kalmalı. Sırada yalıtılmış kadro/kimlik ile uçtan uca deneme ve mobil tarayıcı kontrolü. Yerel Chromium yok. Ana oyuna bağlantı için kullanıcı onayı gerekiyor.

## V12.33 — 3-4-3 kanat savunması ve stoper paylaşımı (12 Aralık)
831c8c1, Node 24.24, testing=true spatialMatch(i,settings,[75,75],seed,false,true), i=0/1 ters yön. 3-4-3 vs 5-3-2, 4-4-2, 4-3-1-2, 4-3-3. İlk 4 seed 219041,342498,610391,733848, ek 4 seed 104057,227514,745113,868570. Varsayılan taktik. Karşılaştırmalar aynı başlangıçları kullanır, davranış değişince rastgele akış ayrışabilir.
Denenen davranış: top sahibi kanattayken (merkezden >85, kale çizgisine <235 motor birimi) 3-4-3 alan markajında pres yapmayan stoperleri merkeze yaklaşan en derin iki farklı rakibe mesafe ve başlangıç koridoruna göre ata. Hedefi kale yönünde 14 birim ve içe %12 kaydır, ağırlık .62×pozisyon etkisi. Kaleci, duran top, uçuş, sahipsiz top, korner ve tuzak dışında. Hız ve skor katsayılarına dokunulmadı.
Satırlar A mevcut, B aday, rakip, maç, kendi gol/şut/xG, rakip gol/şut/xG/karşı karşıya/kontra şutu/kafa/açık orta/penaltı/kırmızı, rakibin genişten (merkezden ≥99) içeri (merkezden <115, kale çizgisine <140) gönderdiği açık oyun pası, hedefin en yakın stoperini başka bir merkez oyuncusuyla paylaştığı pas, hedefin en yakın stoperden >7 m uzakta olduğu pas, ortalama en yakın stoper mesafesi m. Ölçüm pas çıkışında; paylaşılan en yakın stoper, fiili markaj göreviyle aynı olmayabilir. Seed satırları B−A kendi xG, rakip xG, karşı karşıya ve şut.
İlk aday her stoper sırasında yeniden hesaplandı, 32 koşul:
```
A all 32 35 223 27.269 49 308 37.885 67 40 17 118 2 1 187 64 132 8.38
B all 32 41 246 30.853 41 296 37.14 60 45 13 140 3 2 177 47 85 7.18
A 5-3-2 8 6 50 5.119 15 73 9.016 17 6 7 31 1 0 52 21 35 8.02
B 5-3-2 8 9 60 6.102 12 79 9.886 22 7 4 36 0 0 50 16 24 7.4
A 4-4-2 8 7 65 8.003 11 83 9.687 16 15 6 27 0 1 46 18 35 8.71
B 4-4-2 8 11 66 8.668 7 78 10.904 14 19 1 26 3 0 46 14 26 7.68
A 4-3-1-2 8 7 40 4.78 13 79 9.506 15 12 2 26 1 0 41 17 27 7.94
B 4-3-1-2 8 7 51 5.539 11 77 8.062 8 13 2 24 0 1 35 10 15 6.45
A 4-3-3 8 15 68 9.366 10 73 9.676 19 7 2 34 0 0 48 8 35 8.84
B 4-3-3 8 14 69 10.544 11 62 8.288 16 6 6 54 0 1 46 7 20 7.0
219041 0.577 -2.566 -4 -13
342498 -0.056 0.823 0 -8
610391 1.913 -2.083 -3 -6
733848 1.15 3.082 0 15
```
İkinci aday her hareket adımında tek ortak görev listesi, 64 koşul:
```
A all 64 60 421 55.43 98 654 84.588 161 81 28 250 9 1 378 119 267 8.52
B all 64 64 442 53.661 82 651 79.101 129 105 28 290 9 5 398 124 204 7.41
A 5-3-2 16 9 91 9.912 36 180 24.854 48 22 8 69 4 0 107 31 79 8.39
B 5-3-2 16 13 89 11.178 15 173 20.64 36 24 9 78 2 0 121 41 61 7.44
A 4-4-2 16 14 113 14.936 18 181 20.658 37 28 9 56 0 1 94 35 69 8.71
B 4-4-2 16 19 116 14.868 22 180 23.095 37 40 4 56 4 0 96 35 65 8.14
A 4-3-1-2 16 13 94 13.568 22 150 18.347 30 21 4 47 3 0 77 32 49 8.0
B 4-3-1-2 16 16 95 9.105 27 174 19.499 25 24 3 41 3 3 61 20 28 7.14
A 4-3-3 16 24 123 17.015 22 143 20.73 46 10 7 78 2 0 100 21 70 8.87
B 4-3-3 16 16 142 18.511 18 124 15.867 31 17 12 115 0 2 120 28 50 6.95
104057 -1.039 -0.62 -9 -1
219041 -0.496 -1.99 -2 -12
227514 -0.868 -2.247 -9 -12
342498 0.13 -1.264 -6 -7
610391 2.385 -0.515 4 4
733848 -0.596 3.496 -3 23
745113 0.526 -1.364 -8 1
868570 -1.812 -0.982 1 1
```
Üçüncü aday ortak görev listesi yalnız motorun kontra süresi dışında, 64 koşul:
```
A all 64 60 421 55.43 98 654 84.588 161 81 28 250 9 1 378 119 267 8.52
B all 64 71 491 60.003 85 610 72.333 127 93 28 284 5 4 375 123 217 7.81
A 5-3-2 16 9 91 9.912 36 180 24.854 48 22 8 69 4 0 107 31 79 8.39
B 5-3-2 16 18 120 15.251 21 177 21.967 50 28 10 73 0 0 105 38 62 7.89
A 4-4-2 16 14 113 14.936 18 181 20.658 37 28 9 56 0 1 94 35 69 8.71
B 4-4-2 16 24 127 15.429 25 164 19.866 32 30 5 64 3 0 96 33 63 8.22
A 4-3-1-2 16 13 94 13.568 22 150 18.347 30 21 4 47 3 0 77 32 49 8.0
B 4-3-1-2 16 11 106 12.566 24 153 16.112 18 22 6 43 1 3 58 23 31 7.73
A 4-3-3 16 24 123 17.015 22 143 20.73 46 10 7 78 2 0 100 21 70 8.87
B 4-3-3 16 18 138 16.757 15 116 14.389 27 13 7 104 1 1 116 29 61 7.45
104057 -1.771 -2.242 -12 -9
219041 0.267 -1.223 -3 -13
227514 1.171 -2.326 -5 -12
342498 -0.19 -0.75 3 2
610391 1.518 -2.117 -4 -6
733848 0.6 2.668 1 10
745113 0.917 -4.393 -14 -15
868570 2.06 -1.871 0 -1
```
Son aday yeni seed 310957,434414,782201,905658 ile 32 ek eşleşme:
```
A all 32 46 219 28.13 37 316 41.685 76 46 10 135 3 3 186 60 132 8.8
B all 32 35 225 24.885 37 311 39.125 63 50 6 124 7 4 166 47 92 7.77
A 5-3-2 8 7 45 3.952 8 79 10.486 18 15 2 33 1 0 51 21 37 8.73
B 5-3-2 8 5 47 5.615 6 78 9.863 20 13 0 31 1 0 42 9 23 7.63
A 4-4-2 8 11 56 9.002 11 80 8.536 16 14 2 30 0 0 45 16 38 8.8
B 4-4-2 8 8 55 5.315 9 79 10.198 18 8 3 29 2 3 46 13 31 8.31
A 4-3-1-2 8 13 55 7.169 7 78 10.083 14 9 2 21 0 2 39 16 25 8.75
B 4-3-1-2 8 9 45 4.631 11 83 9.372 10 24 0 22 2 1 34 15 16 6.89
A 4-3-3 8 15 63 8.007 11 79 12.579 28 8 4 51 2 1 51 7 32 8.9
B 4-3-3 8 13 78 9.324 11 71 9.692 15 5 3 42 2 0 44 10 22 8.01
310957 0.087 -1.275 -7 -4
434414 -2.302 0.253 1 1
782201 0.432 -0.65 -4 2
905658 -1.463 -0.887 -3 -4
```
Toplam 96 çiftte genişten pas hedefi en yakın stoper mesafesi 8,61→7,80 m; >7 m 399/564→309/541. Rakip xG 126,27→111,46, şut 970→921, karşı karşıya 237→190, gol 135→122, kendi gol 106→106. Rakip kontra şut 127→143 ve kontra gol 20→25. 5-3-2 karşı karşıya 66→70, 4-3-1-2 kontra şut 30→46. Son 32 çiftte kendi gol 46→35. Varsayılan motor değişmedi. Sırada 4-3-1-2 karşısında genişten merkeze geçişte ve top kaybında rollerin dönüşü, 5-3-2 iki forvet arası koşular. Düşük çizgi, ofsayt tuzağı, kanat ve tempo denge konuları korunuyor.
96 kontrol + 32 ilk aday + 64 ikinci + 96 son aday. İkinci ve son adayda ayrıca toplam 4 taktik/oyuncu değişimi maç kontrolü. checks/wing-cover.cjs ile seed 219041 ek 16 tekrar raporlardaki tüm metriklerde eşleşti. Node sözdizimi, süre, konum, skor, isabet, şut, pas, enerji, xG kontrolleri geçti. Tarayıcı/mobil testi yapılmadı. Yalnız demo test betiği ve günlük değişti.

## V12.33 — Merkez stoper (12 Aralık)
5-3-2 ve 4-3-1-2 karşısında 16 yeni maç, önceki eşlenmiş kontrolle kıyaslandı. Merkez stoperi ek markajdan çıkarınca rakip karşı karşıya 32→26, kontra şutu 18→32, xG 18,52→19,30. Aday reddedildi, motor değişmedi.

## V12.33 — Top tarafındaki stoper (12 Aralık)
16 eşlenmiş maçta ek alan markajında top tarafındaki stoperin hedefi merkezden en az 36 birim uzakta tutuldu. Stok→aday karşı karşıya 32→36, kontra şutu 18→24. Sınırsız aday 36/26. Özellikle 5-3-2 karşısında kötüleşti. Motor değişmedi.

## V12.33 — Merkez orta saha desteği (12 Aralık)
16 eşlenmiş maçta kanat savunmasında top tarafındaki pres dışı merkez oyuncusu stoper hattının 40 birim önüne yaklaştı. Rakip karşı karşıya 32→28, kontra şutu 18→23, xG 18,52→19,30. 5-3-2 karşısında kontra şutu 6→13. Aday alınmadı.

## V12.33 — Düşük çizgide kademeli geri çekilme (12 Aralık)
Çizgi 20, karma/uzun, 32 eşleşmiş çift. Genel çizgi kaymasını kontra başlangıcında 3 sn içinde artırınca ilk 5 sn rakip şutları 127→97. İki grupta da 4-3-3 rakip xG düştü (toplam 35,39→28,18), 4-4-2 arttı (26,77→31,05). Genel değişiklik alınmadı.

## V12.33 — 4-4-2 merkez orta saha (12 Aralık)
Çizgi 20, önceki 16 koşulda kademeli çekilme sadece merkez orta sahada denendi. Stok→aday rakip kontra şutu 33→25, duran top başlangıcı dışı xG 24,12→24,13. Karşı karşıya karma 9→2, uzun 4→10. Tutarsız, uygulanmadı.

## V12.33 — Ofsayt tuzağı (12 Aralık)
Pas koridoru eşiği 13→8, 4-3-3 ve 4-4-2, iki taraf, 75/75, çizgi 50, 16 eşleşmiş çift (seed 912351 + 7919×0..3). Girişim 88→97, başarı 2→4 (gruplarda 0→1 ve 2→3), rakip karşı karşıya 15→15, xG 16,93→16,79. Başarı sayısı düşük, aday uygulanmadı. Sonraki kontrol yüksek çizgi.

## V12.33 — Yüksek çizgide ofsayt tuzağı
Önceki 16 eşleşmede tuzak kuran takımın çizgisi 90, rakibinki 50. Eşik 13→8 ile girişim 87→97, başarılı tuzak 1→0, rakip karşı karşıya 17→11, rakip xG 8,33→8,02. Çizgi 50 ve 90 sonuçları tutarsız olduğu için mevcut eşik 13 korundu.

## V12.33 — Ofsayt tuzağı kapalı/açık
32 maç, eşik 13, 75/75, 4-3-3 ve 4-4-2, taraflar dönüşümlü, seed 763021 ve 770940. Her çizgide sekiz eşleşme. Kapalı→açık rakip karşı karşıya ve toplam xG: çizgi 50’de 15→4 ve 8,90→5,56; çizgi 90’da 13→4 ve 6,07→2,69. Açıkken 36+38 girişimde 1+1 tuzak başarısı. Küçük örneklem.

## V12.33 — Uzun pasa karşı ofsayt tuzağı
Önceki açık/kapalı testin aynı 16 eşleşmesinde rakip uzun pas oynadı (32 maç). Kapalı→açık: çizgi 50’de rakip karşı karşıya 7→12, xG 7,11→7,31, tuzak başarısı 0/31. Çizgi 90’da karşı karşıya 3→4, xG 3,04→2,95, başarı 2/24. Her çizgide sekiz eşleşme.

## V12.33 — Kısa pasa karşı ofsayt tuzağı
Önceki 16 eşleşmede rakip kısa pas oynadı (32 maç). Kapalı→açık: çizgi 50’de rakip karşı karşıya 12→6, toplam xG 9,40→6,69, tuzak başarısı 0/55. Çizgi 90’da karşı karşıya 11→15, xG 5,87→5,15, başarı 0/44. Çizgi başına sekiz eşleşme.

## V12.33 — Kısa pas testindeki 99 tuzak girişimi
Aynı 16 tuzak açık maç tekrarlandı. Çizgi 50/90 için tuzak sırasında 38/37 pas, seçilen koşucuya 9/10 pas. Bu 19 pasın 17’sinde koşucu pas anında çizginin gerisindeydi, ikisinde yalnızca 0,06 ve 0,02 m ilerideydi. Tuzağa yazılan ofsayt 0. Yalnızca testte ölçüm eklendi.

## V12.33 — Ofsayt karar eşiği
Aynı 16 kısa pas maçı tekrarlandı. İki sınır pozisyonunda alıcı rakip yarı sahada ve topun önünde. Pas anında çizgiyi 1,64 ve 5,78 cm geçti. İkisi de motorun 0,5 saha birimi (9,05 cm) toleransında, ofsayt kararı çıkmadı.

## V12.33 — Ofsayt sınır testi
24 kontrollü konumda oyuncu konum kontrolü ve pas anı karar koşulu sınandı (48 doğrulama). İki yön, iki yarı saha, top çizginin önünde/gerisinde, eşik çevresinde 0,49/0,50/0,51 saha birimi. Tüm kontroller geçti.

## V12.33 — 13 Aralık, b828134
Pas ve oyuncu konumu aynı ofsayt kontrolünü kullanıyor. 48/48 kontrol geçti, 16 kısa pas maçında ölçülen istatistikler eşleşti. Tolerans ve tuzak ayarları korundu.

## V12.33 — 13 Aralık, entegrasyon ön kontrolü
Başlangıç ve 20 yerel canlı maç testi geçti, 200/200 oyuncu değişikliği uygulandı. Açık işler arasında kalıcı oyuncu kimliğiyle uçtan uca kadro testi ve mobil tarayıcı kontrolü var.

## V12.33 — Çevrimdışı kadro eşlemesi
Örnek kadroda boş forma numaraları maç için tamamlandı. Tam maçta 101→112 kimlik takibi ve duraklama testi geçti. Gerçek sunucu bağlantısı sonraki aşama.

## V12.33 — Hazırlık kadrosu, 13 Aralık
Demo hazırlık şablonunu seçiyor. Ana oyunun worldSeed, loadLineups ve validateLineup işlevleriyle yerel testte 2×(11+7) kimlik eşleşti. D1 yanıtı örnekti, canlı bağlantı bekliyor.

## V12.33 — İki kadrolu çevrimdışı hazırlık maçı
Örnek D1 yanıtıyla 4-3-3 ve 4-4-2 tam maç oynadı (2-3). 2/2 değişiklik, 22 oyuncu kimliği, özellikleri ve taktikler doğrulandı. Canlı D1 bağlantısı açık.

## V12.33 — Hazırlık davetinden kadro okuma
Demo kontrolüne loadFriendlyTeams eklendi. Salt okunur yerel SQLite testinde bekleyen davet reddedildi, kabul edilen maç 2-0 tamamlandı, iki değişiklik geçti. Canlı D1 bağlantısı kurulmadı.

## V12.33 — Ana oyun 332c20e
Tam ve uyumlu iki kadrolu yeni hazırlık maçları için sunucu motoru bağlandı. Yerel kayıt/devam, komut, sonuç ve XP çağrısı testleri geçti. Canlı yayın doğrulaması bekliyor.

## V12.33 — Ana oyun 971373e
Hazırlık maçlarında sunucu konumları anlatım sekmesine bağlandı. Yerel maç, veri ve çizim kontrolleri geçti. Mobil görünüm ve canlı yayın doğrulaması bekliyor.

## Canlı maç — eec6e6e
Kompakt skor ve Kadro/Taktik/Roller sekmeleri eklendi. Taktik taslağı ve rol atama testleri geçti. Mobil görünüm doğrulaması bekliyor.

## 2D canlı maç — 99d219a
Yayın maç saatine bağlandı, iki dakikalık oyun verisi tutuluyor. Yerel 5 dk testinde normal, gecikmeli, tek eksik paket ve yedek sorgu akışlarında boş kare süresi 0. Canlı cihaz testi bekliyor.

## Canlı maç düğmeleri — 13 Aralık
Yerel olay testinde sekmeler, taktik, diziliş, beş rol, değişiklik ve iptal, ihraç, hak sınırı ve rapor geçti. Kaptan seçimi kaydediliyor, hazırlık motorunda özel etkisi yok. Mobil dokunma testi bekliyor.

## Hazırlık maçı — bb4d460
Doğuştan Lider kaptan saha içi özelliklere %2 katkı sağlıyor (üst sınır 99). Otomatik seçim, rol değişimi, ihraç, oyuncu değişikliği ve tekrar testleri geçti.

## Canlı maç — 7744c73
Taktik onayı düğme altına taşındı. 2D hazırlık maçında kendi aktif kadronun enerji sekmesi eklendi. Yerel taktik, enerji ve değişiklik kontrolleri geçti.

## 2D senkron — bfe46c9
Sunucu saatine göre kare seçimi, 1,2 sn tampon. Yerel iki istemci testinde 480 ms gecikme ve beş yeniden açılışta 750/750 konum eşleşti. Gerçek cihaz testi bekliyor.

## Hazırlık motoru kontrolü
Yerel testte 89. dakikada kornerler motorda 2-1, canlı veride 0-0 (seed 1234). Eksikler arasında duran top yetenekleri, mevki uyumu ve takım antrenmanı bonusu var.

## Hazırlık motoru — 7df440e
Korner olayları, duran top uzmanlığı, mevki cezası ve takım antrenmanı bağlandı. Yerel kontroller geçti, motor ve canlı veride kornerler 2-5.

## Canlı taktik kontrolü
Aynı başlangıçta 9 ayar ayrı ayrı 2D akışını değiştirdi. Sol/sağ/iki kanat resmî motorda aynı hesaplanıyor. 2D pas, topa sahip olma, xG ve ofsayt canlı istatistiklerde görünmüyor.

## Hazırlık maçları — 2eac91b
Canlı istatistiklere ve rapora topa sahip olma, toplam ve isabetli pas, xG, ofsayt ve top kapma eklendi. Yerel testte 12 satır doğrulandı.

## 13 Aralık 2026 — 2D hazırlık kontrolü
16 maçta 3 ofsayt. Çizgi 90 + tuzak açık 4 maçta 22 girişim, 0 doğrudan başarı, kornerler 20–2. Kontrollü testte korner sonrası asist adayı eski pasörde kaldı. Motor değişmedi.
## 13 Aralık 2026 — Hazırlık 2D b3e638b
Kontra koşusu, son savunmacı, korner asisti ve uzaklaştırma, ara pası ve ofsayt algısı düzenlendi.
24 eş senaryoda ofsayt 10→18, tuzak başarısı 0/49→4/64. Tuzak açıkken korner farkı sürüyor (21–6). Kontrollü pozisyonlar ve motor testi geçti.
## 13 Aralık 2026 — Hazırlık 2D gol animasyonu 228bffc
Kale dalgası, konfeti ve golcü/skor kartı maç saatiyle 1,85 sn gösteriliyor. Canvas testinde dakika geçişi, yeniden giriş ve azaltılmış hareket kontrol edildi.
## 13 Aralık 2026 — Hazırlık 2D 8581dfc
İki savunmacı top ve merkez arasında görev paylaşıyor. Destek koşuları ayrıldı. Görselden kurulan 16 senaryo ve motor testi geçti.
## 13 Aralık 2026 — Hazırlık 2D 68c962a
Kaleciye açık yolda koşu süreye takılmıyor. 12 açık senaryoda geri pas yerine şut, 12 baskılı senaryoda pas görüldü. İki savunmacı ve motor testleri geçti.
## 13 Aralık 2026 — Hazırlık 2D 6236362
Açık kanat, kaleciye karşı pas (16/16), kontra süresi, seken top asisti ve top kapma düzeltildi. Çizgi ve tuzak kararları güncellendi.
24 eş senaryoda çizgi 90 kornerleri 13–13, tuzak açıkken 24–11. Tuzaklı korner farkı takipte.
