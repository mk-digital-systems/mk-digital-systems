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
  { id: "applications", label: { tr: "Uygulamalar", en: "Applications", de: "Anwendungen", fr: "Applications" } },
  { id: "templates", label: { tr: "Şablonlar", en: "Templates", de: "Vorlagen", fr: "Modèles" } },
  { id: "documents", label: { tr: "Dokümanlar", en: "Documents", de: "Dokumente", fr: "Documents" } },
];

export const freeResources: FreeResource[] = [{
  id: "mk-puantaj",
  published: true,
  name: "MK Puantaj",
  category: "applications",
  description: {
    tr: "Personel kayıtlarınızı oluşturun, günlük çalışma durumlarını takip edin ve aylık puantajınızı hazırlayın.",
    en: "Keep employee records, track daily attendance and prepare monthly timesheets.",
    de: "Personal erfassen, die tägliche Anwesenheit dokumentieren und monatliche Stundenzettel erstellen.",
    fr: "Gérez votre personnel, suivez les présences quotidiennes et préparez vos feuilles de présence mensuelles.",
  },
  image: { src: "/free-resources/mk-puantaj-v2.webp", alt: {
    tr: "MK Puantaj aylık takip tablosundan örnek görünüm",
    en: "Example view of the MK Puantaj monthly attendance table",
    de: "Beispielansicht der monatlichen Anwesenheitstabelle von MK Puantaj",
    fr: "Exemple du tableau de présence mensuel de MK Puantaj",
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
    de: "Erstellen Sie Hochformat-Videos (9:16) aus Fotos und Clips: Szenen anordnen, Texte und Lauftext, Kino- und Retro-Film-Looks, Sprachaufnahme per Mikrofon. Ergebnis als MP4 herunterladen. Ihre Dateien verlassen Ihr Gerät nicht. Aktuelles Chrome oder Edge empfohlen.",
    fr: "Créez des vidéos verticales (9:16) à partir de vos photos et clips : ordre des scènes, textes et poèmes défilants, looks cinéma et film ancien, voix off au micro. Téléchargez le résultat en MP4. Vos fichiers ne quittent jamais votre appareil. Chrome ou Edge récent recommandé.",
  },
  image: { src: "/free-resources/video-atolyesi-v3.webp", alt: {
    tr: "Mavi Kadraj Video Atölyesi düzenleme ekranından örnek görünüm",
    en: "Example view of the Mavi Kadraj Video Workshop editor",
    de: "Beispielansicht des Editors von Mavi Kadraj Video Atölyesi",
    fr: "Exemple de l’éditeur Mavi Kadraj Video Atölyesi",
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
    de: "Kostenlose Excel-Vorlage und PDF-Ersteller: Mit einer leeren Tabelle beginnen, Titel und Spalten selbst eintragen, Formeln und eine Summenzeile hinzufügen, Schrift und Ausrichtung pro Zeile, Spalte oder Zelle festlegen. Als Excel (.xlsx) oder PDF herunterladen.",
    fr: "Modèle Excel et créateur de PDF gratuits : partez d’un tableau vierge, saisissez votre titre et vos colonnes, ajoutez des formules et une ligne de total, réglez police et alignement par ligne, colonne ou cellule. Téléchargez en Excel (.xlsx) ou PDF.",
  },
  image: { src: "/free-resources/mk-excel-pdf-v2.webp", alt: {
    tr: "Boş tabloyla açılan MK Excel & PDF Şablon Oluşturucu",
    en: "MK Excel & PDF template maker opened with a blank table",
    de: "MK Excel & PDF Şablon Oluşturucu mit leerer Tabelle",
    fr: "MK Excel & PDF Şablon Oluşturucu avec un tableau vierge",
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
    de: "Kostenlose Lagerverwaltung: Artikel anlegen, Zu- und Abgänge erfassen; aktueller Bestand, Warnung bei kritischem Bestand und Lagerwert werden automatisch berechnet. Bestandsliste und Bewegungen als Excel mit Formeln oder PDF exportieren.",
    fr: "Application gratuite de suivi de stock : ajoutez vos articles, enregistrez entrées et sorties ; stock actuel, alerte de stock critique et valeur du stock sont calculés automatiquement. Exportez la liste et les mouvements en Excel avec formules ou en PDF.",
  },
  image: { src: "/free-resources/mk-stok-takip-v1.webp", alt: {
    tr: "MK Stok Takip stok listesinden örnek görünüm",
    en: "Example view of the MK Stok Takip stock list",
    de: "Beispielansicht der Bestandsliste von MK Stok Takip",
    fr: "Exemple de la liste de stock de MK Stok Takip",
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
    de: "Kostenloser Einnahmen-Ausgaben-Rechner: Buchungen mit Datum, Kategorie und Zahlungsart erfassen; Saldo, Monatsübersicht und Kategorien werden automatisch berechnet. Export als Excel mit Formeln oder PDF.",
    fr: "Suivi gratuit des recettes et dépenses : enregistrez vos opérations avec date, catégorie et mode de paiement ; solde, synthèse mensuelle et répartition par catégorie sont calculés automatiquement. Export Excel avec formules ou PDF.",
  },
  image: { src: "/free-resources/mk-gelir-gider-v1.webp", alt: {
    tr: "MK Gelir Gider kayıtlar ekranından örnek görünüm",
    en: "Example view of the MK Gelir Gider records screen",
    de: "Beispielansicht der Buchungen in MK Gelir Gider",
    fr: "Exemple de l’écran des opérations de MK Gelir Gider",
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
  de: {
    label: "Kostenlose Ressourcen", title: "Technologie für alle.", accent: "Wir entwickeln. Wir teilen.",
    description: "Digitale Werkzeuge, fertige Vorlagen und kostenlose Software, die Ihre Arbeit erleichtern. Ohne Registrierung. Ohne Abonnement.",
    all: "Alle", filter: "Ressourcenkategorien", empty: "In dieser Kategorie gibt es noch keine Ressourcen.", emptyText: "Neue Ressourcen veröffentlichen wir hier, sobald sie fertig sind.",
    free: "Kostenlos", open: "Anwendung öffnen", download: "{format} herunterladen", version: "Version", updated: "Letzte Aktualisierung", desktop: "Computer", mobileWeb: "Mobiles Web",
    offline: "Offline-HTML", offlineNote: "Die HTML-Datei funktioniert am Computer offline. Nutzen Sie auf Mobilgeräten die Webversion; lokale HTML-Dateien und Speicherung werden unter Android und iOS unterschiedlich unterstützt. Web- und Dateiversion speichern getrennt; Daten lassen sich mit einer JSON-Sicherung übertragen.",
    language: "Anwendungssprache: Türkisch", upcoming: "Weitere Werkzeuge folgen", upcomingText: "Wir entwickeln weiterhin kostenlose digitale Ressourcen.",
    motto: "Wissen und Technologie gewinnen durch Teilen an Wert.", example: "Beispielansicht", details: "Details", templateLanguage: "Vorlagensprache: Türkisch",
  },
  fr: {
    label: "Ressources gratuites", title: "La technologie pour tous.", accent: "Nous créons. Nous partageons.",
    description: "Des outils numériques, des modèles prêts à utiliser et des logiciels gratuits pour simplifier votre travail. Sans inscription. Sans abonnement.",
    all: "Tout", filter: "Catégories de ressources", empty: "Cette catégorie ne contient pas encore de ressources.", emptyText: "Nous publierons de nouvelles ressources ici dès qu’elles seront prêtes.",
    free: "Gratuit", open: "Ouvrir l’application", download: "Télécharger en {format}", version: "Version", updated: "Dernière mise à jour", desktop: "Ordinateur", mobileWeb: "Web mobile",
    offline: "HTML hors ligne", offlineNote: "Le fichier HTML fonctionne hors ligne sur ordinateur. Sur mobile, utilisez la version web ; la prise en charge des fichiers HTML locaux et du stockage varie sous Android et iOS. Les deux versions conservent des données séparées ; transférez-les avec une sauvegarde JSON.",
    language: "Langue de l’application : turc", upcoming: "D’autres outils arrivent", upcomingText: "Nous continuons à développer des ressources numériques gratuites.",
    motto: "Le savoir et la technologie prennent de la valeur lorsqu’ils sont partagés.", example: "Exemple d’affichage", details: "Détails", templateLanguage: "Langue du modèle : turc",
  },
};
