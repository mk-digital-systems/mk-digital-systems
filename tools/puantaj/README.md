# Ücretsiz Kaynaklar ve MK Puantaj

Mevcut Next.js projesine eklenen bağımsız kaynak kataloğu ve tarayıcıda çalışan personel/puantaj uygulaması. Dağıtım, hesap, API veya veritabanı kurulumu içermez.

## Sayfalar ve dosyalar

- Türkçe katalog: `/tr/ucretsiz-kaynaklar`
- Diğer katalog dilleri: `/en/free-resources`, `/de/free-resources`, `/fr/free-resources`
- Uygulamayı açma ve indirme: `/free-resources/MK-Puantaj.html`
- İndirilebilir dosya: `public/free-resources/MK-Puantaj.html`
- Uygulama arayüzü Türkçedir. Diğer katalog dillerinde bu bilgi kartta belirtilir.

## Yeni kaynak ekleme

`content/free-resources.ts` içindeki `freeResources` listesine bir kayıt ekleyin. Kategori kimliği `resourceCategories` içinde bulunmalıdır. İsim, açıklama, görsel, sürüm, güncelleme tarihi, cihazlar, çevrimdışı destek, ücretsiz bilgisi, açma adresi ve indirmeler bu dosyada yönetilir.

Kaynak hazır olana kadar `published: false` kullanın. Eksik özellik veya bağlantı alanını eklemeyin; kart yalnızca mevcut alanları gösterir. Yeni kategorileri dört dilde etiketleriyle `resourceCategories` listesine ekleyin. Boş kategoriler otomatik olarak boş durum gösterir.

Dağıtılacak dosyayı `public/free-resources/` altına koyun. `downloads` listesine örneğin `{ url: "/free-resources/ornek.xlsx", filename: "Ornek.xlsx", format: "Excel" }` ekleyin. Aynı yöntem HTML, PDF, ZIP ve diğer uygun dosyalar için geçerlidir. Yerel indirme adresleri aynı kaynaktan sunulmalıdır; tarayıcıların `download` davranışı harici alan adlarında farklıdır. Yeni kaynak eklemek sayfa veya kart bileşenini değiştirmeyi gerektirmez.

## Uygulama kaynakları

- `shell.html`: semantik HTML, diyaloglar ve ağ bağlantılarını engelleyen CSP.
- `app.css`: bağımsız açık tema, mobil düzen ve A4 yatay yazdırma stilleri.
- `core.js`: veri doğrulama, tarih aralıkları, ay/gün hesapları, toplamlar.
- `app.js`: personel yönetimi, manuel puantaj, yerel kayıt, ayarlar, yedekleme ve dışa aktarma.
- `excel.js`: yalnızca Excel cetveli; birleşik başlık, tablo, imza alanları, baskı ayarları ve marka bilgileri. Kullanıcı metinleri formül yerine `inlineStr` olarak yazılır. Aylık toplamlar `COUNTIF`, fiilî gün ise tam gün + yarım gün × 0,5 formülüyle hesaplanır; mevcut sonuçlar önbelleğe de yazılır. Excel'de günlük kodlar değiştirildiğinde toplamlar güncellenir.
- `tools/free-apps/xlsx.js`: paylaşılabilir bağımlılıksız ZIP, XML ve sütun adresleme yardımcıları. Yapı [Microsoft SpreadsheetML belgesini](https://learn.microsoft.com/en-us/office/open-xml/spreadsheet/structure-of-a-spreadsheetml-document) izler.
- `scripts/build-puantaj.mjs`: kaynakları tek HTML dosyasına gömer.
- `scripts/capture-puantaj.mjs`: gerçek uygulamayı açıkça örnek olarak adlandırılmış verilerle görüntüler ve katalog görselini üretir. Örnek kayıtlar dağıtılan HTML'ye eklenmez.

`npm run build:puantaj` ile dosyayı yeniden üretin. Bu adım `npm run dev` ve `npm run build` öncesinde de otomatik çalışır. Üretilen HTML'yi doğrudan düzenlemeyin. Web ve indirme bağlantıları aynı dosyayı kullandığı için işlevleri aynıdır. Uygulama sürümünü değiştirirken `app.js` başlığındaki sürümü ve katalogdaki sürüm/tarih bilgisini birlikte güncelleyin. Başlığın sağındaki WhatsApp düğmesi numarayı `lib/contact-config.ts`'ten alır.

## Veri davranışı

Kayıt anahtarı `mk-puantaj:v1`, JSON şema sürümü `1`'dir. Kayıtlar tarayıcının `localStorage` alanındadır. Her değişiklik doğrulanıp depolamaya başarıyla yazıldıktan sonra arayüze uygulanır. Kota veya erişim hatası açıkça gösterilir. Bozuk veri kendiliğinden sıfırlanmaz; ham veriyi indirme, geçerli yedekten kurtarma ve onaylı sıfırlama seçenekleri vardır. Başka sekmede değişmiş verinin üzerine sessizce yazılmaz.

Ad, soyad ve başlangıç tarihi zorunludur. Personel silinmez; çıkış tarihi ile ayrılan olarak görüntülenir. Geçmiş aylarda çalıştığı dönemler gösterilir. Günler varsayılan olarak boştur; otomatik tatil veya çalışma ataması yoktur. Puantaj hücresindeki değişiklik hemen kaydedilmez: değişen hücreler işaretlenir, toplamlar önizleme olarak güncellenir ve kayıt yalnızca “Değişiklikleri kaydet” ile yapılır. “Değişiklikleri geri al” kaydedilmemiş değişiklikleri atar. Kaydedilmemiş değişiklik varken ay/yıl/bölüm değiştirmek onay ister, sayfadan çıkmak tarayıcı uyarısı verir, Excel/yazdırma ise önce kaydetmeyi ister. Henüz gelmeyen günlere (cihaz saatine göre bugünden sonrası) kayıt girilemez; eski sürümden kalan ileri tarihli bir kayıt yalnızca temizlenebilir. Çıkış verilen personelde çıkış tarihinden sonraki günler, çıkış ayının sonuna kadar otomatik X (Çalışmadı) gösterilir, kilitlidir ve toplamlara/Excel'e/çıktıya X olarak girer. Bu işaretler saklanmaz, çıkış tarihinden türetilir; çıkış tarihi değişirse kendiliğinden güncellenir. Personel çıkış ayından sonraki aylarda listelenmez. Puantaj ekranının üstünde yalnızca aktif ve pasif (ayrılmış) personel sayıları gösterilir. Mevcut puantajları dışarıda bırakacak giriş/çıkış tarihi değişikliği, kayıtları silmek yerine reddedilir. Kullanıcı önce ilgili günlük kayıtları bilinçli olarak temizlemelidir.

JSON yedeklerinin şeması, tarihler, durum kodları, personel bağlantıları, kimlik tekrarları, maaş biçimi ve logo türü doğrulanır. En fazla 1000 personel, 10 MB yedek, 500 KB logo desteklenir. Tarayıcının yerel depolama kotası daha düşük olabilir. Geri yükleme ve sıfırlama açık onay gerektirir.

Web, farklı tarayıcılar ve yerel dosya ayrı kayıt alanları kullanır. Taşıma JSON yedeğiyle yapılır. Tarayıcı verilerini temizlemek, özel oturumu kapatmak, HTML dosyasını taşımak veya yeniden adlandırmak kayıtlara erişimi etkileyebilir. Mobilde web sürümü önerilir; Android/iOS yerel HTML ve depolama desteği garanti edilmez. Masaüstü çevrimdışı kullanım indirilen HTML içindir; web sayfasını ilk kez çevrimdışı açan bir PWA/service worker eklenmemiştir.

Maaş yalnızca personel kartında bilgi olarak saklanır. Ücret, bordro, muhasebe, SGK veya ödeme hesabı yapılmaz.

## Entegrasyonun sınırları

Yeni sayfa `app/[locale]/free-resources/page.tsx`, filtreler `components/resources/FreeResources.tsx`, ortak kart `ResourceCard.tsx`, sayfaya özel stiller `resources.module.css` içindedir. Merkezi rota, canonical/hreflang ve sitemap eklendi. Navigasyonda yeni bağlantı vardır; `useLocaleHref` yalnızca yeni sayfa için statik rota segmentini kullanır.

Ana sayfa bileşenleri, hero, animasyonlar, proje vitrini, ticari ürün içerikleri ve global tasarım tokenları değiştirilmedi. Üyelik, ödeme, abonelik veya harici veritabanı eklenmedi.

## Doğrulama

PowerShell yürütme ilkesi `npm.ps1` dosyasını engelliyorsa aşağıdaki komutlarda `npm.cmd` kullanın.

```powershell
$env:SITE_URL='http://localhost:3000'
npm.cmd run build
npm.cmd run typecheck
npm.cmd run test:e2e
```

`tests/free-resources.spec.ts` katalog, dosya bağlantıları, dört dil, mobil yerleşim, erişilebilirlik, personel işlemleri, tarih sınırları, artık yıllar, tüm durum toplamları, kayıt temizleme, geçmiş kayıtlar, JSON/Excel çıktıları, geçersiz yedekler, depolama hataları, sekme çakışması, açık sıfırlama onayı ve indirilen HTML'nin çevrimdışı çalışmasını kapsar. `tests/site.spec.ts` sitemap kontrolü yeni dört sayfayı da doğrular.

Tarayıcı testleri masaüstü Chromium ve mobil ekran boyutlarıyla yürütülür; fiziksel Android/iOS veya yerel Microsoft Excel uygulamasında doğrulama yerine geçmez. Excel çıktısının ZIP/OOXML içeriği ve sayısal hücreleri ayrıca bağımsız `openpyxl` okuyucusuyla denetlenebilir. Test çıktıları `test-results/`, görsel kontroller `artifacts/qa/` altındadır.

Canlı dağıtım veya Git push yapılmaz; bunlar ayrıca kullanıcı onayı gerektirir.

## Ortak ücretsiz uygulama marka standardı

`content/free-app-branding.json` şirket adı, site adresi, logo kaynağı, uygulama/belge metinleri ve filigran opaklığının tek kaynağıdır. Logo `public/brand/icon-192.png` dosyasıdır; yeni logo üretilmez. `scripts/lib/free-app-branding.mjs` logoyu ve ortak sunum kodunu bağımsız HTML içine gömer. `tools/free-apps/branding.js` ve `branding.css` başlık, alt bilgi ve yazdırılabilir belge bileşenlerini sağlar. Gelecekteki Excel ve form araçları aynı yapılandırma ve bileşenleri kullanabilir.

Uygulama üstünde logo/ürün adı, altında “MK Digital Systems tarafından ücretsiz olarak kullanıma sunulmuştur.” ve tıklanabilir site adresi bulunur. PDF/yazdırma belgelerinde uzun belge oluşturma metni ve küçük logo vardır. Excel cetvelinde son istek uyarınca kısa kullanım metni kullanılır. İşletmenin yüklediği logo şirket markasından ayrıdır.

Uygulama filigranı bütün bölümlerde çalışma alanına ortalanır; %4 opaklık, sabit konum, tek görsel, korunmuş en-boy oranı ve `pointer-events: none` kullanır. Sadece MK Puantaj CSS'inde tanımlıdır. Belge yazdırılırken uygulamanın büyük filigranı gizlenir.

## Excel cetveli ve baskı filigranı

Excel tasarımı uygulamanın veri şemasından ve puantaj hesaplarından ayrıdır. Gün sütunları eşit/dar, hücreler ortalı, tablonun kenarlıkları ince, toplamlar sağda ve kılavuz çizgileri kapalıdır. Kayıtsız hücreler boş kalır. Firma adı varsa başlıkta görünür. Kod açıklamaları birleşik tek satırdadır; hazırlayan/onaylayan alanları ve küçük marka alt bilgisi tablodan sonra gelir.

A4 yatay baskı, tek sayfa genişliği ve serbest dikey sayfalama kullanılır. Yazdırma alanı kullanılan belgeyle sınırlıdır. Başlıklar `_xlnm.Print_Titles` ile her sayfada yinelenir.

Excel'in üstbilgi resmi yöntemi (`legacyDrawingHF`/VML) kullanılır. Özgün logonun yaklaşık %4 görünümü tutarlı baskı için beyaz zeminle önceden birleştirilir. Görsel üstbilgi katmanında verilerin arkasındadır; hücreler üzerine büyük bir çizim konulmaz. Küçük alt bilgi logosu ayrı bir resimdir. Filigran normal hücre görünümünde değil, masaüstü Excel'in Sayfa Düzeni, Baskı Önizleme ve baskı/PDF çıktısında görünür. Excel web sürümü üstbilgi resmi filigranını desteklemez. Yöntem [Microsoft'un filigran açıklamasına](https://support.microsoft.com/en-us/excel/get-started/add-a-watermark-in-excel) dayanır.

Beş örnek senaryo: Şubat 2027 (28 gün, 1 personel), Şubat 2028 (29 gün, 12 personel), Nisan 2026 (30 gün, 55 personel), Aralık 2026 (31 gün, 120 personel), Ocak 2028 (31 gün, 3 personel, firma adı boş). Örnekler `artifacts/qa/excel/` altındadır. Gerçek Microsoft Excel ile salt okunur açılıp PDF'ye aktarılır; ayrıca `openpyxl`, ZIP/XML ve tarayıcı testleriyle doğrulanır.

## Teslim doğrulaması — 1 Aralık 2026

- Üretim derlemesi, TypeScript kontrolü ve `git diff --check` başarılı.
- Mevcut 115 kontrol ile 13 yeni kontrol, tam paket ve etkilenen test tekrarlarıyla doğrulandı. İlk tam çalıştırmada yerel test sunucusunun çalışma zamanı `SITE_URL` ayarı yüzünden dört iletişim canonical kontrolü başarısızdı; yerel ortam ayarı düzeltilip site testlerinin tamamı geçirildi. Üretim ortamı ayarlarına dokunulmadı.
- Masaüstü ve mobil genişliklerde katalog/uygulama, dört dilde katalog ve WCAG kontrolleri geçti. İndirilen HTML internet kapalıyken çalıştı ve yenilemede verileri korudu.
- Microsoft Excel'de beş örnek dosya açıldı. Günlük T kodu Y olarak değiştirilince fiilî toplamın 1,5 → 1 → 1,5 olarak yeniden hesaplandığı doğrulandı. Örnek dosyaların asılları bu testte değiştirilmedi.
- Excel'in ürettiği PDF'ler A4 yataydır: 1, 3 ve 12 personelli örnekler 1 sayfa; 55 personel 3 sayfa; 120 personel 5 sayfa. Tüm sayfalarda başlık tekrarı, son sayfada imza alanları ve marka bilgisi kontrol edildi. Windows PDF motoruyla görsellere dönüştürülüp incelendi.
- Özgün logo uygulama başlığında, uygulama filigranında, Excel baskı filigranında ve belge alt bilgisinde kullanılır. Bağımsız HTML bütün marka görsellerini içerir.
- Fiziksel mobil cihaz testi yapılmadı. Mobil uyumluluk Chromium ekran boyutlarıyla doğrulandı. Excel filigranı masaüstü Excel'in sayfa düzeni/baskı görünümüne yöneliktir; web Excel için filigran garantisi verilmez.
- Canlı dağıtım, Git push, harici veritabanı, üyelik veya ödeme sistemi oluşturulmadı. Önceden var olan `CLAUDE-TO-CODEX-HANDOFF.md` dosyası korundu.
