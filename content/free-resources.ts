import type { Locale } from "@/config/i18n";

type Translation = Record<Locale, string>;
export type ResourceCategory = { id: string; label: Translation };
export type FreeResource = {
  id: string;
  published: boolean;
  name: string;
  category: string;
  description: Translation;
  image?: { src: string; alt: Translation };
  version?: string;
  updatedAt?: string;
  devices?: ("desktop" | "mobileWeb")[];
  offline?: "desktopHtml";
  free?: boolean;
  language?: string;
  openUrl?: string;
  downloads?: { url: string; filename: string; format: string }[];
  /** Internal route of the SEO page (content/free-resource-pages), written in Turkish and English. */
  page?: "/free-resources/excel-template-maker" | "/free-resources/timesheet-app" | "/free-resources/video-editor" | "/free-resources/stock-tracking-app" | "/free-resources/income-expense-tracker";
};

// Add a category here and a published resource below; no page changes are needed.
// Files of any appropriate format (HTML, XLSX, PDF, ZIP, etc.) live in public/.
export const resourceCategories: ResourceCategory[] = [
  { id: "applications", label: { tr: "Uygulamalar", en: "Applications" } },
  { id: "templates", label: { tr: "Şablonlar", en: "Templates" } },
  { id: "documents", label: { tr: "Dokümanlar", en: "Documents" } },
];

export const freeResources: FreeResource[] = [{
  id: "mk-puantaj",
  published: true,
  name: "MK Puantaj",
  category: "applications",
  description: {
    tr: "Personel kayıtlarınızı oluşturun, günlük çalışma durumlarını takip edin ve aylık puantajınızı hazırlayın.",
    en: "Keep employee records, track daily attendance and prepare monthly timesheets.",
  },
  image: { src: "/free-resources/mk-puantaj-v2.webp", alt: {
    tr: "MK Puantaj aylık takip tablosundan örnek görünüm",
    en: "Example view of the MK Puantaj monthly attendance table",
  } },
  version: "1.1.0",
  updatedAt: "2026-12-01",
  devices: ["desktop", "mobileWeb"],
  offline: "desktopHtml",
  free: true,
  language: "tr",
  openUrl: "/free-resources/MK-Puantaj.html",
  downloads: [{ url: "/free-resources/MK-Puantaj.html", filename: "MK-Puantaj.html", format: "HTML" }],
  page: "/free-resources/timesheet-app",
}, {
  id: "video-atolyesi",
  published: true,
  name: "Mavi Kadraj · Video Atölyesi",
  category: "applications",
  description: {
    tr: "Fotoğraf ve videolarınızdan dikey (9:16) video hazırlayın: sahne sıralama, yazı ve akan şiir, sinema ve eski film görünümleri, mikrofonla anlatım kaydı. Sonucu MP4 olarak indirin. Dosyalarınız cihazınızdan çıkmaz. Güncel Chrome veya Edge önerilir.",
    en: "Create vertical (9:16) videos from your photos and clips: arrange scenes, add text and scrolling poems, cinema and vintage film looks, and record voice-over. Download the result as MP4. Your files never leave your device. Latest Chrome or Edge recommended.",
  },
  image: { src: "/free-resources/video-atolyesi-v3.webp", alt: {
    tr: "Mavi Kadraj Video Atölyesi düzenleme ekranından örnek görünüm",
    en: "Example view of the Mavi Kadraj Video Workshop editor",
  } },
  version: "2.0.0",
  updatedAt: "2026-12-01",
  devices: ["desktop"],
  free: true,
  language: "tr",
  openUrl: "/free-resources/video-atolyesi/index.html",
  page: "/free-resources/video-editor",
}, {
  id: "mk-excel-pdf",
  published: true,
  name: "MK Excel & PDF Şablon Oluşturucu",
  category: "templates",
  description: {
    tr: "Ücretsiz Excel şablonu ve PDF oluşturucu: boş tablodan başlayın, başlığı ve sütunları kendiniz yazın; formül ve toplam satırı ekleyin, yazı ve hizalamayı satır, sütun ya da hücre bazında ayarlayın. Excel (.xlsx) veya PDF olarak indirin. Malzeme, stok, demirbaş, fiyat ya da her türlü tablo için.",
    en: "Free Excel template and PDF maker: start from a blank table, write your own title and columns, add formulas and a total row, and style text and alignment per row, column or cell. Download as Excel (.xlsx) or PDF. For materials, stock, inventory, prices or any table.",
  },
  image: { src: "/free-resources/mk-excel-pdf-v2.webp", alt: {
    tr: "Boş tabloyla açılan MK Excel & PDF Şablon Oluşturucu",
    en: "MK Excel & PDF template maker opened with a blank table",
  } },
  version: "1.0.0",
  updatedAt: "2026-12-01",
  devices: ["desktop"],
  offline: "desktopHtml",
  free: true,
  language: "tr",
  openUrl: "/free-resources/MK-Excel-PDF-Sablon.html",
  downloads: [{ url: "/free-resources/MK-Excel-PDF-Sablon.html", filename: "MK-Excel-PDF-Sablon.html", format: "HTML" }],
  page: "/free-resources/excel-template-maker",
}, {
  id: "mk-stok-takip",
  published: true,
  name: "MK Stok Takip",
  category: "applications",
  description: {
    tr: "Ücretsiz stok takip programı: ürünlerinizi ekleyin, giriş ve çıkışları kaydedin; mevcut stok, kritik stok uyarısı ve stok değeri kendiliğinden hesaplansın. Stok listesini ve hareketleri formülleri hazır Excel dosyası ya da PDF olarak alın.",
    en: "Free stock tracking app: add your products and record stock in and out; current stock, critical-stock alerts and stock value are calculated for you. Export the stock list and movements as a formula-ready Excel file or PDF.",
  },
  image: { src: "/free-resources/mk-stok-takip-v1.webp", alt: {
    tr: "MK Stok Takip stok listesinden örnek görünüm",
    en: "Example view of the MK Stok Takip stock list",
  } },
  version: "1.0.0",
  updatedAt: "2026-12-01",
  devices: ["desktop", "mobileWeb"],
  offline: "desktopHtml",
  free: true,
  language: "tr",
  openUrl: "/free-resources/MK-Stok-Takip.html",
  // The Excel file is a blank, formula-ready template (scripts/lib/blank-templates.mjs).
  downloads: [{ url: "/free-resources/MK-Stok-Takip.html", filename: "MK-Stok-Takip.html", format: "HTML" }, { url: "/free-resources/sablonlar/MK-Stok-Takip-Sablonu.xlsx", filename: "MK-Stok-Takip-Sablonu.xlsx", format: "Excel" }],
  page: "/free-resources/stock-tracking-app",
}, {
  id: "mk-gelir-gider",
  published: true,
  name: "MK Gelir Gider",
  category: "applications",
  description: {
    tr: "Ücretsiz gelir gider takip programı: gelir ve giderlerinizi tarih, kategori ve ödeme şekliyle kaydedin; bakiye, aylık özet ve kategori dağılımı kendiliğinden hesaplansın. Kayıtları formülleri hazır Excel dosyası ya da PDF olarak alın.",
    en: "Free income and expense tracker: record income and expenses with date, category and payment method; running balance, monthly summary and category breakdown are calculated for you. Export to a formula-ready Excel file or PDF.",
  },
  image: { src: "/free-resources/mk-gelir-gider-v1.webp", alt: {
    tr: "MK Gelir Gider kayıtlar ekranından örnek görünüm",
    en: "Example view of the MK Gelir Gider records screen",
  } },
  version: "1.0.0",
  updatedAt: "2026-12-01",
  devices: ["desktop", "mobileWeb"],
  offline: "desktopHtml",
  free: true,
  language: "tr",
  openUrl: "/free-resources/MK-Gelir-Gider.html",
  // The Excel file is a blank, formula-ready template (scripts/lib/blank-templates.mjs).
  downloads: [{ url: "/free-resources/MK-Gelir-Gider.html", filename: "MK-Gelir-Gider.html", format: "HTML" }, { url: "/free-resources/sablonlar/MK-Gelir-Gider-Tablosu.xlsx", filename: "MK-Gelir-Gider-Tablosu.xlsx", format: "Excel" }],
  page: "/free-resources/income-expense-tracker",
}];

type ResourceCopy = {
  label: string; title: string; accent: string; description: string; all: string;
  filter: string; empty: string; emptyText: string; free: string; open: string;
  download: string; version: string; updated: string; desktop: string; mobileWeb: string;
  offline: string; offlineNote: string; language: string; upcoming: string; upcomingText: string;
  motto: string; example: string; details: string; templateLanguage: string;
};
export const resourcesCopy: Record<Locale, ResourceCopy> = {
  tr: {
    label: "Ücretsiz Kaynaklar", title: "Teknoloji herkes için.", accent: "Üretiyoruz, paylaşıyoruz.",
    description: "İşlerinizi kolaylaştıran dijital araçlar, hazır şablonlar ve ücretsiz yazılımlar. Üyelik yok, abonelik yok.",
    all: "Tümü", filter: "Kaynak kategorileri", empty: "Bu kategoride henüz kaynak yok.",
    emptyText: "Yeni kaynaklar hazır olduğunda burada paylaşacağız.", free: "Ücretsiz", open: "Uygulamayı Aç",
    download: "{format} Olarak İndir", version: "Sürüm", updated: "Son güncelleme", desktop: "Bilgisayar", mobileWeb: "Mobil web",
    offline: "Çevrimdışı HTML", offlineNote: "İndirilen HTML, masaüstünde çevrimdışı kullanılabilir. Mobilde web sürümünü kullanın; Android ve iOS’ta yerel HTML açma ve veri saklama desteği tarayıcıya göre değişir. Web ve dosya sürümleri ayrı kayıt tutar; verilerinizi JSON yedeğiyle taşıyabilirsiniz.",
    language: "Uygulama dili: Türkçe", upcoming: "Yeni araçlar yolda", upcomingText: "Ücretsiz dijital kaynaklarımızı geliştirmeye devam ediyoruz.",
    motto: "Bilgi ve teknoloji paylaştıkça değer kazanır.", example: "Örnek görünüm", details: "Ayrıntılar ve kullanım", templateLanguage: "Şablon dili: Türkçe",
  },
  en: {
    label: "Free Resources", title: "Technology for everyone.", accent: "We create. We share.",
    description: "Digital tools, ready-to-use templates and free software to make work easier. No registration. No subscription.",
    all: "All", filter: "Resource categories", empty: "No resources in this category yet.", emptyText: "We will share new resources here when they are ready.",
    free: "Free", open: "Open Application", download: "Download {format}", version: "Version", updated: "Last updated", desktop: "Desktop", mobileWeb: "Mobile web",
    offline: "Offline HTML", offlineNote: "The downloaded HTML works offline on desktop. Use the web version on mobile; local HTML and storage support varies on Android and iOS. Web and file versions store data separately; transfer it with a JSON backup.",
    language: "Application language: Turkish", upcoming: "More tools on the way", upcomingText: "We are continuing to develop free digital resources.",
    motto: "Knowledge and technology grow in value when shared.", example: "Example view", details: "Details and how to use", templateLanguage: "Template language: Turkish",
  },
};
