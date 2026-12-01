# MK Excel & PDF Şablon Oluşturucu

`sablon.html` markasız ortak kaynaktır ve Mustafa'nın kendi kopyasıyla
(`Desktop\azg yedek\mk_liste_pdf_excel_gelismis.html`) birebir aynı tutulur. İşlevsel bir değişiklik
iki dosyaya birlikte uygulanır.

Sitede yayımlanan `public/free-resources/MK-Excel-PDF-Sablon.html`, `npm run build:excel-pdf` ile bu kaynaktan üretilir
(`npm run dev` ve `npm run build` öncesinde otomatik çalışır). Derleme yalnızca MK Digital Systems
başlığını, alt bilgisini, PDF alt notunu ve simgesini ekler (`tools/free-apps`); üretilen dosyayı doğrudan düzenlemeyin.

- Boş başlar: başlık, sütun adları ve sıra numarası yoktur.
- Formüller `=` ile başlar: `=TOPLA(C1:C8)`, `=ORTALAMA(…)`, `=MIN(…)`, `=MAKS(…)`, `=SAY(…)`, `=C2*D2`.
  Sütunlar A, B, C…; satırlar başlığın altından 1'den başlar. Değerlendirici `eval` kullanmaz; döngüler `#DÖNGÜ` verir.
  Excel çıktısında formüller canlı Excel formülü (SUM/AVERAGE/MIN/MAX/COUNT), düz sayılar sayı olarak yazılır.
- Σ Toplam Satırı, sayı içeren sütunlara toplam formülü ekler.
- Yazı ayarları ve hizalama "Uygulanacak yer" seçimine göre tüm listelere, seçili satıra, sütuna veya hücreye uygulanır.
- Katalog görseli: `node scripts/capture-excel-pdf.mjs`.
