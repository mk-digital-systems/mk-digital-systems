# MK ücretsiz tablo uygulamaları: MK Stok Takip ve MK Gelir Gider

MK Puantaj gibi tek dosyalık, internetsiz çalışan, üyeliksiz uygulamalardır. `npm run build:table-apps`
(`npm run dev` / `npm run build` öncesinde otomatik) `public/free-resources/MK-Stok-Takip.html` ve
`MK-Gelir-Gider.html` dosyalarını üretir; üretilen HTML'yi doğrudan düzenlemeyin.

| Dosya | Görev |
|---|---|
| `kit.js` | Ortak kayıt katmanı (doğrulamadan yazmaz, başka sekmede değişen veya bozuk veriyi ezmez), onay penceresi, indirme, tarih/para biçimi, Ayarlar bölümü |
| `xlsx.js` | Bağımlılıksız ZIP/OOXML yazıcı (Puantaj ile ortak; derlemede isteğe bağlı sıkıştırma) |
| `workbook.js` | Ortak Excel düzeni: stiller, formüller, açılır listeler, koşullu renkler, sabit başlık, A4 yatay yazdırma, MK alt notu |
| `table-apps.css` | Tablo uygulamalarına özel stiller (temel stiller `tools/puantaj/app.css`) |
| `branding.js/css` | MK başlığı, WhatsApp “Bilgi ve iletişim” düğmesi, alt bilgi, filigran |
| `../stok/`, `../gelir-gider/` | Her uygulamanın `core.js` (veri modeli, doğrulama, hesaplar), `excel.js` (Excel çıktısı), `app.js` (arayüz), `shell.html` |

**Excel:** Uygulamanın Excel çıktısı kullanıcının kayıtlarıyla doldurulmuş, formülleri canlı bir çalışma kitabıdır;
altına yeni satırlar için boş, formüllü satırlar eklenir. Katalogdaki “Excel Olarak İndir” dosyaları
(`public/free-resources/sablonlar/`) aynı kodun kayıtsız halidir (`scripts/lib/blank-templates.mjs`); testler repodaki
dosyaların güncel olduğunu denetler. Formüller Microsoft Excel'de örnek veriyle doğrulanmıştır.

**Kurallar:** Kayıtlar yalnızca tarayıcıda (`mk-stok-takip:v1`, `mk-gelir-gider:v1`) saklanır; ileri tarihli kayıt girilemez;
hareketi olan ürün silinmez; stok eksiye düşecekse onay istenir. Sürüm numarası `app.js` başlığında ve
`content/free-resources.ts` içinde birlikte güncellenir. Katalog görselleri: `node scripts/capture-table-apps.mjs`.
