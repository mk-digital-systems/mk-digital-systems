/* ==========================================================================
 * SEO landing pages for the free resources (content/free-resources.ts).
 * Written in Turkish and English only: the applications themselves are Turkish.
 * Every claim here matches what the application actually does; keep them in sync
 * when an application changes (tools/puantaj, tools/excel-pdf, video-atolyesi).
 * ========================================================================== */

export const resourcePageLocales = ["tr", "en"] as const;
export type ResourcePageLocale = (typeof resourcePageLocales)[number];

export const resourcePageIds = ["excel-pdf", "puantaj", "video", "stok", "gelir-gider"] as const;
export type ResourcePageId = (typeof resourcePageIds)[number];

/** Internal routes; the Turkish URL comes from config/i18n pathnames. */
export const resourcePageRoutes = {
  "excel-pdf": "/free-resources/excel-template-maker",
  puantaj: "/free-resources/timesheet-app",
  video: "/free-resources/video-editor",
  stok: "/free-resources/stock-tracking-app",
  "gelir-gider": "/free-resources/income-expense-tracker",
} as const satisfies Record<ResourcePageId, string>;
export type ResourcePageRoute = (typeof resourcePageRoutes)[ResourcePageId];

export type ResourcePageCopy = {
  meta: { title: string; description: string };
  eyebrow: string;
  title: string;
  lead: string;
  highlights: string[];
  /** Answers the need-based searches (e.g. “ücretsiz puantaj şablonu”) in plain language. */
  intro: { title: string; paragraphs: string[] };
  featuresTitle: string;
  features: { title: string; text: string }[];
  stepsTitle: string;
  steps: string[];
  usesTitle: string;
  uses: string[];
  faqTitle: string;
  faq: { q: string; a: string }[];
};

export type ResourcePage = {
  id: ResourcePageId;
  /** Catalogue entry (content/free-resources.ts) that holds the app URL, image, version and download. */
  resourceId: string;
  route: ResourcePageRoute;
  applicationCategory: "BusinessApplication" | "MultimediaApplication";
  operatingSystem: string;
  copy: Record<ResourcePageLocale, ResourcePageCopy>;
};

export const resourcePages: ResourcePage[] = [
  {
    id: "excel-pdf",
    resourceId: "mk-excel-pdf",
    route: resourcePageRoutes["excel-pdf"],
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web browser",
    copy: {
      tr: {
        meta: {
          title: "Ücretsiz Excel Şablonu ve Form Oluşturucu | MK Digital Systems",
          description: "Kendi Excel tablolarınızı, listelerinizi ve formlarınızı kolayca oluşturun. Excel ve PDF çıktıları alın. Programsız çalışır, üyelik gerekmez.",
        },
        eyebrow: "Ücretsiz kaynak · Excel, form ve PDF",
        title: "Ücretsiz Excel Şablonu ve Form Oluşturucu",
        lead: "MK Excel & PDF Şablon Oluşturucu ile hazır kalıplara uymak zorunda kalmadan kendi tablonuzu hazırlayın. Boş bir tablodan başlayın; başlığı ve sütunları siz yazın, formülleri ekleyin, sonucu Excel dosyası ya da PDF olarak indirin. Üyelik, kurulum ya da ücret yok.",
        highlights: ["Boş tablodan başlar", "Formül ve toplam satırı", "Excel (.xlsx) ve PDF çıktısı", "Verileriniz tarayıcınızda kalır"],
        intro: {
          title: "Online Excel tablosu, liste ve form hazırlayın",
          paragraphs: [
            "Ücretsiz bir Excel şablonu ya da tablo oluşturucu arıyorsanız, ihtiyacınıza uymayan hazır dosyalarla uğraşmanız gerekmez. MK Excel & PDF Şablon Oluşturucu ile tablonuzu tarayıcıda, sıfırdan ve kendi sütunlarınızla hazırlarsınız; bilgisayarınızda Excel yüklü olmasa bile programsız olarak gerçek bir Excel (.xlsx) dosyası oluşturursunuz.",
            "Malzeme ve stok listesi hazırlama, fiyat tablosu, teslim tutanağı ya da yazdırılıp elle doldurulacak bir form: başlığı ve sütunları yazın, gerekirse formül ve toplam satırı ekleyin, sonra Excel olarak indirin ya da A4 PDF olarak yazdırın. Dosyayı kaydedip yeniden açarak kendi hazır Excel formlarınızı oluşturabilirsiniz.",
          ],
        },
        featuresTitle: "Excel şablonu oluşturucuda neler var?",
        features: [
          { title: "Kendi şablonunuzu yazın", text: "Tablo başlıksız ve sütun adsız açılır. Malzeme listesi, stok sayımı, fiyat tablosu ya da demirbaş listesi; ihtiyacınız olan sütunları kendiniz belirlersiniz. Aynı belgeye birden fazla tablo ekleyebilirsiniz." },
          { title: "Formüller ve toplam satırı", text: "=TOPLA(C1:C8), =ORTALAMA, =MIN, =MAKS, =SAY ve =B2*C2 gibi dört işlem formülleri anında hesaplanır. Σ Toplam Satırı, sayı içeren sütunların toplamını tek tıkla ekler." },
          { title: "Satır, sütun ve hücre bazında biçim", text: "Yazı tipi, boyut, kalınlık, italik ve hizalamayı tüm tabloya, seçili satıra, seçili sütuna ya da tek bir hücreye uygulayın. Sütun genişliğini sürükleyerek, satır yüksekliğini piksel olarak ayarlayın." },
          { title: "Gerçek Excel dosyası", text: "Excel çıktısında formüller Excel formülü, sayılar sayı olarak yazılır; dosyayı Excel'de açıp bir değeri değiştirdiğinizde toplamlar da güncellenir. Kenarlıklar, başlık rengi ve A4 sayfa düzeni korunur." },
          { title: "A4 PDF çıktısı", text: "PDF / Yazdır ile tabloyu A4 dikey ya da yatay yazdırın veya tarayıcının “PDF olarak kaydet” seçeneğiyle PDF dosyası oluşturun. Tablo sayfa genişliğine sığdırılır, başlık satırı her sayfada tekrarlanır." },
          { title: "Otomatik kayıt ve dosya", text: "Çalışmanız tarayıcıda otomatik saklanır. Dosyayı Kaydet ile JSON olarak indirip daha sonra Dosya Aç ile kaldığınız yerden devam edebilirsiniz." },
        ],
        stepsTitle: "Excel şablonu nasıl oluşturulur?",
        steps: [
          "“Uygulamayı Aç” ile aracı tarayıcınızda açın ya da HTML dosyasını indirip bilgisayarınızda çalıştırın.",
          "Liste başlığını ve sütun başlıklarını yazın; gerektiği kadar satır ve sütun ekleyin.",
          "Verilerinizi girin; hesap gereken hücrelere = ile başlayan bir formül yazın ya da Σ Toplam Satırı'nı kullanın.",
          "Yazı ve hizalamayı satır, sütun ya da hücre bazında ayarlayın.",
          "Excel İndir ile .xlsx dosyanızı alın ya da PDF / Yazdır ile A4 PDF oluşturun.",
        ],
        usesTitle: "Hangi işler için kullanılır?",
        uses: ["Malzeme ve kablo listeleri", "Stok ve depo sayımı", "Fiyat ve teklif tabloları", "Demirbaş ve zimmet listeleri", "Sipariş ve teslimat listeleri", "Görev ve katılım listeleri"],
        faqTitle: "Sık sorulan sorular",
        faq: [
          { q: "Excel şablonu oluşturucu gerçekten ücretsiz mi?", a: "Evet. MK Digital Systems tarafından ücretsiz sunulur; üyelik, abonelik ya da ödeme bilgisi istenmez." },
          { q: "Bilgisayarımda Excel yüklü olmasa da kullanabilir miyim?", a: "Evet. Araç tarayıcıda çalışır ve .xlsx dosyasını kendisi üretir. İndirdiğiniz dosyayı Excel'de ya da .xlsx açabilen başka bir tablo programında açabilirsiniz." },
          { q: "Hangi formülleri kullanabilirim?", a: "TOPLA, ORTALAMA, MIN, MAKS ve SAY işlevleri ile toplama, çıkarma, çarpma ve bölme desteklenir. Sütunlar A, B, C…, satırlar başlığın altından 1'den başlar; örneğin =TOPLA(D1:D8) ya da =B2*C2. Excel çıktısında bu formüller Excel formülüne dönüşür." },
          { q: "Verilerim bir sunucuya gönderiliyor mu?", a: "Hayır. Tablolarınız yalnızca kullandığınız tarayıcıda saklanır ve hiçbir sunucuya gönderilmez. Tarayıcı verilerini temizlemeden önce Dosyayı Kaydet ile yedek almanızı öneririz." },
          { q: "İnternet olmadan çalışır mı?", a: "HTML olarak indirdiğiniz dosya masaüstünde internet bağlantısı olmadan çalışır; Excel ve PDF çıktısı da çevrimdışı alınabilir." },
        ],
      },
      en: {
        meta: {
          title: "Free Excel Template and Form Maker | MK Digital Systems",
          description: "Create your own Excel tables, lists and forms online. Export to Excel and PDF. Works in the browser; no software or sign-up needed.",
        },
        eyebrow: "Free resource · Excel, forms and PDF",
        title: "Free Excel Template and Form Maker",
        lead: "With MK Excel & PDF Template Maker you build your own table instead of adapting a fixed template. Start from a blank table, write the title and columns, add formulas and download the result as an Excel file or a PDF. No sign-up, installation or fee.",
        highlights: ["Starts with a blank table", "Formulas and a total row", "Excel (.xlsx) and PDF output", "Your data stays in your browser"],
        intro: {
          title: "Make Excel tables, lists and forms online",
          paragraphs: [
            "Looking for a free Excel template or table maker? Instead of adapting a ready-made file, build your table in the browser from scratch with your own columns. You get a real Excel (.xlsx) file even without Excel installed.",
            "Material and stock lists, price tables, delivery notes or a form to print and fill in by hand: write the title and columns, add formulas and a total row if needed, then download as Excel or print an A4 PDF. Save the file and reopen it to build your own reusable Excel forms.",
          ],
        },
        featuresTitle: "What does the Excel template maker include?",
        features: [
          { title: "Write your own template", text: "The table opens without a title or column names. Material lists, stock counts, price tables or inventory lists: you decide the columns. Add several tables to the same document." },
          { title: "Formulas and a total row", text: "Formulas such as =TOPLA(C1:C8) (sum), =ORTALAMA (average), =MIN, =MAKS (max), =SAY (count) and arithmetic like =B2*C2 are calculated instantly. The Σ total row adds column totals in one click." },
          { title: "Formatting per row, column or cell", text: "Apply font, size, weight, italics and alignment to the whole table, the selected row, the selected column or a single cell. Drag column widths and set row heights in pixels." },
          { title: "A real Excel file", text: "The Excel export writes formulas as Excel formulas and numbers as numbers, so totals update when you change a value in Excel. Borders, the header colour and the A4 page setup are kept." },
          { title: "A4 PDF output", text: "Use PDF / Print to print the table on A4 portrait or landscape, or create a PDF with your browser's “Save as PDF”. The table fits the page width and the header row repeats on every page." },
          { title: "Autosave and files", text: "Your work is saved automatically in the browser. Save it as a JSON file and open it again later to continue." },
        ],
        stepsTitle: "How to create an Excel template",
        steps: [
          "Open the tool in your browser with “Open Application”, or download the HTML file and run it on your computer.",
          "Type the list title and the column headings; add as many rows and columns as you need.",
          "Enter your data; type a formula starting with = where you need a calculation, or use the Σ total row.",
          "Adjust text and alignment per row, column or cell.",
          "Download an .xlsx file with Excel İndir, or create an A4 PDF with PDF / Yazdır.",
        ],
        usesTitle: "What can you use it for?",
        uses: ["Material and cable lists", "Stock and warehouse counts", "Price and quotation tables", "Inventory and asset lists", "Order and delivery lists", "Task and attendance lists"],
        faqTitle: "Frequently asked questions",
        faq: [
          { q: "Is the Excel template maker really free?", a: "Yes. MK Digital Systems offers it free of charge; no account, subscription or payment details are needed." },
          { q: "Do I need Excel installed?", a: "No. The tool runs in the browser and creates the .xlsx file itself. Open the downloaded file in Excel or any spreadsheet program that reads .xlsx." },
          { q: "Which formulas are supported?", a: "The Turkish functions TOPLA (sum), ORTALAMA (average), MIN, MAKS (max) and SAY (count), plus addition, subtraction, multiplication and division. Columns are A, B, C…; rows start at 1 below the header, e.g. =TOPLA(D1:D8) or =B2*C2. In the Excel export they become standard Excel formulas." },
          { q: "Is my data sent to a server?", a: "No. Your tables are stored only in the browser you use and are never sent to a server. Save a JSON backup before clearing browser data." },
          { q: "Does it work offline? Which language is the interface?", a: "The downloaded HTML file works offline on a desktop, including Excel and PDF output. The interface is in Turkish." },
        ],
      },
    },
  },
  {
    id: "puantaj",
    resourceId: "mk-puantaj",
    route: resourcePageRoutes.puantaj,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web browser",
    copy: {
      tr: {
        meta: {
          title: "Ücretsiz Puantaj Programı ve Excel Şablonu | MK Digital Systems",
          description: "Personel puantaj cetvelinizi ücretsiz hazırlayın. Günlük çalışma kayıtlarınızı oluşturun, Excel olarak indirin. Üyelik gerekmez.",
        },
        eyebrow: "Ücretsiz kaynak · Puantaj",
        title: "Ücretsiz Puantaj Programı ve Excel Puantaj Cetveli",
        lead: "MK Puantaj ile personelinizi kaydedin, her günün çalışma durumunu işaretleyin ve aylık puantaj cetvelinizi Excel ya da PDF olarak alın. Kurulum, üyelik ve ücret yok; kayıtlarınız yalnızca sizin cihazınızda tutulur.",
        highlights: ["Personel ve günlük puantaj", "Aylık toplam ve fiilî gün", "Excel puantaj cetveli ve PDF", "Çevrimdışı HTML sürümü"],
        intro: {
          title: "Ücretsiz puantaj şablonu ve aylık personel puantaj tablosu",
          paragraphs: [
            "Ücretsiz bir puantaj şablonu ya da Excel puantaj cetveli arıyorsanız, boş bir tabloyu her ay elle düzenlemek yerine MK Puantaj ile puantajınızı online oluşturabilirsiniz. Personelinizi bir kez ekleyin; her ay için günleri gösteren aylık personel puantaj tablosu kendiliğinden hazırlanır.",
            "Günlük çalışma durumlarını işaretleyin; toplamlar ve fiilî gün otomatik hesaplanır. Ay sonunda hazır puantaj cetvelini Excel olarak indirin ya da PDF olarak yazdırın. Personelin işe giriş ve çıkış tarihlerini de tuttuğu için basit bir ücretsiz personel takip programı olarak da kullanılabilir; üyelik ve kurulum gerekmez.",
          ],
        },
        featuresTitle: "Puantaj programında neler var?",
        features: [
          { title: "Personel kayıtları", text: "Ad, görev, işe giriş ve çıkış tarihi, aylık maaş bilgisi ve notlarla personel kartları oluşturun. Aktif ve ayrılmış personeli ayrı listeleyin, personel kartını yazdırın." },
          { title: "Günlük puantaj", text: "Tam gün (T), yarım gün (Y), çalışmadı (X), hafta tatili, izinli, raporlu, devamsız ve resmî tatil durumlarını renkli gün menüsünden seçin. Değişiklikler siz “Değişiklikleri kaydet” diyene kadar kaydedilmez; isterseniz geri alırsınız." },
          { title: "Hızlı işaretleme ve kurallar", text: "“Tüm aktifleri Çalıştı (T) işaretle” seçili günün boş kayıtlarını tek tıkla doldurur. Henüz gelmeyen günlere kayıt girilemez; çıkış verilen personelin çıkış sonrası günleri o ayın sonuna kadar otomatik “Çalışmadı” görünür." },
          { title: "Aylık toplamlar", text: "Her personel için durum sayıları ve fiilî çalışma günü (tam gün + yarım gün × 0,5) otomatik hesaplanır." },
          { title: "Excel puantaj cetveli ve PDF", text: "Aylık puantajı başlıklı, imza alanlı ve yazdırmaya hazır Excel dosyası olarak indirin; toplamlar Excel formülleriyle gelir. Yazdır / PDF ile A4 yatay çıktı alın." },
          { title: "Yedek ve gizlilik", text: "Veriler tarayıcınızda saklanır, sunucuya gönderilmez. JSON yedeğiyle kayıtlarınızı başka bir tarayıcıya ya da bilgisayara taşıyabilirsiniz." },
        ],
        stepsTitle: "Puantaj nasıl tutulur?",
        steps: [
          "MK Puantaj'ı tarayıcıda açın ya da HTML dosyasını indirip bilgisayarınızda çalıştırın.",
          "Ayarlar'dan işletme adınızı ve isterseniz logonuzu ekleyin.",
          "Personeller bölümünden çalışanlarınızı işe giriş tarihleriyle ekleyin.",
          "Puantaj bölümünde ayı seçin, günlere durum işaretleyin ve “Değişiklikleri kaydet”e basın.",
          "Ay sonunda Excel indir ya da Yazdır / PDF ile puantaj cetvelinizi alın.",
        ],
        usesTitle: "Kimler için uygun?",
        uses: ["Şantiye ve saha ekipleri", "Küçük işletmeler ve mağazalar", "Restoran ve kafeler", "Atölye ve üretim işletmeleri", "Temizlik ve güvenlik ekipleri", "Tarım ve mevsimlik işçiler"],
        faqTitle: "Sık sorulan sorular",
        faq: [
          { q: "MK Puantaj ücretsiz mi?", a: "Evet. MK Digital Systems tarafından ücretsiz sunulur; üyelik, abonelik ya da kurulum gerekmez." },
          { q: "Puantajı Excel'e aktarabilir miyim?", a: "Evet. Excel indir ile seçili ayın puantaj cetveli .xlsx olarak iner; günlük kodlar, durum toplamları ve fiilî gün sütunları Excel formülleriyle gelir." },
          { q: "Maaş veya bordro hesaplıyor mu?", a: "Hayır. MK Puantaj çalışma günlerini takip eder. Maaş bilgisi yalnızca bilgi amaçlı tutulur; ücret ya da bordro hesaplanmaz." },
          { q: "Telefonda kullanabilir miyim?", a: "Telefonda web sürümünü tarayıcıdan kullanabilirsiniz. İndirilen HTML dosyası masaüstü içindir; Android ve iOS'ta yerel HTML açma ve kayıt desteği tarayıcıya göre değişir." },
          { q: "Verilerim nerede saklanıyor?", a: "Yalnızca kullandığınız tarayıcıda. Web ve indirilen HTML sürümleri ayrı kayıt tutar; verilerinizi Ayarlar'daki JSON yedeğiyle taşıyın ve düzenli yedek alın." },
        ],
      },
      en: {
        meta: {
          title: "Free Timesheet App and Excel Timesheet Template | MK Digital Systems",
          description: "Prepare your staff timesheet for free. Record daily attendance and download it as an Excel timesheet. No sign-up needed.",
        },
        eyebrow: "Free resource · Timesheet",
        title: "Free Timesheet App and Excel Timesheet",
        lead: "With MK Puantaj you keep employee records, mark each day's attendance and export the monthly timesheet to Excel or PDF. No installation, account or fee; your records stay on your own device.",
        highlights: ["Employees and daily attendance", "Monthly totals and days worked", "Excel timesheet and PDF", "Offline HTML version"],
        intro: {
          title: "A free timesheet template and monthly attendance sheet",
          paragraphs: [
            "Looking for a free timesheet template or an Excel attendance sheet? Instead of editing a blank sheet every month, create your timesheet online with MK Puantaj. Add your employees once; a monthly attendance table with every day of the month is prepared automatically.",
            "Mark each day; totals and days worked are calculated for you. At month end, download a ready timesheet as Excel or print it as PDF. Because it also keeps start and exit dates, it works as a simple free employee tracking tool, with no account or installation.",
          ],
        },
        featuresTitle: "What does the timesheet app include?",
        features: [
          { title: "Employee records", text: "Create employee cards with name, role, start and end dates, monthly salary and notes. List active and former employees separately and print an employee card." },
          { title: "Daily attendance", text: "Choose full day, half day, did not work, weekly rest, leave, sick leave, absent or public holiday from a colour-coded day menu. Changes are only stored when you press “Save changes”, and can be undone." },
          { title: "Quick marking and rules", text: "“Mark all active as worked” fills the empty records of the selected day in one click. Future days cannot be filled in; after an employee's exit date the rest of that month is shown automatically as “did not work”." },
          { title: "Monthly totals", text: "Status counts and actual days worked (full days + half days × 0.5) are calculated for every employee." },
          { title: "Excel timesheet and PDF", text: "Download the month as a print-ready Excel file with a title and signature fields; totals are Excel formulas. Print or save an A4 landscape PDF." },
          { title: "Backup and privacy", text: "Data is stored in your browser and never sent to a server. Move your records to another browser or computer with a JSON backup." },
        ],
        stepsTitle: "How to keep a timesheet",
        steps: [
          "Open MK Puantaj in your browser, or download the HTML file and run it on your computer.",
          "Add your business name and, optionally, your logo in Settings.",
          "Add your employees with their start dates.",
          "Pick the month, mark each day and press “Save changes”.",
          "At month end, download the Excel timesheet or print a PDF.",
        ],
        usesTitle: "Who is it for?",
        uses: ["Construction and field crews", "Small businesses and shops", "Restaurants and cafés", "Workshops and production", "Cleaning and security teams", "Farms and seasonal workers"],
        faqTitle: "Frequently asked questions",
        faq: [
          { q: "Is MK Puantaj free?", a: "Yes. MK Digital Systems offers it free of charge; no account, subscription or installation is needed." },
          { q: "Can I export the timesheet to Excel?", a: "Yes. The selected month downloads as an .xlsx timesheet with daily codes, status totals and days worked calculated by Excel formulas." },
          { q: "Does it calculate payroll?", a: "No. MK Puantaj tracks working days. The salary field is for reference only; wages or payroll are not calculated." },
          { q: "Can I use it on my phone?", a: "Use the web version in your phone's browser. The downloaded HTML file is meant for desktops; local HTML and storage support on Android and iOS depends on the browser." },
          { q: "Where is my data stored? Which language is the interface?", a: "Only in the browser you use; the web and downloaded versions keep separate records, so use the JSON backup to move them. The interface is in Turkish." },
        ],
      },
    },
  },
  {
    id: "video",
    resourceId: "video-atolyesi",
    route: resourcePageRoutes.video,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Web browser (Chrome, Edge)",
    copy: {
      tr: {
        meta: {
          title: "Ücretsiz Video Editörü – Fotoğraftan Video Yapma | MK Digital Systems",
          description: "Fotoğraflarınızı müzik, yazı ve animasyonlarla videoya dönüştürün. Ücretsiz, filigransız ve programsız video oluşturma aracı; MP4 indirin.",
        },
        eyebrow: "Ücretsiz kaynak · Video",
        title: "Ücretsiz Video Editörü: Fotoğraftan Video Yapın",
        lead: "Mavi Kadraj · Video Atölyesi ile fotoğraf ve videolarınızı sahne sahne sıralayın; yazı, akan şiir, müzik ve kendi sesinizle anlatım ekleyin, sonucu Reels, TikTok ve Shorts gibi dikey formatlar için 9:16 MP4 olarak indirin. Tarayıcıda çalışır, dosyalarınız cihazınızdan çıkmaz.",
        highlights: ["9:16 dikey video", "Yazı ve akan şiir", "Sinema ve eski film görünümleri", "Full HD veya 4K MP4, filigransız"],
        intro: {
          title: "Fotoğraftan müzikli video ve şiirli video hazırlayın",
          paragraphs: [
            "Fotoğraftan video yapmak ya da müzikli bir fotoğraf videosu hazırlamak için program indirmeniz gerekmez. Video Atölyesi tarayıcıda çalışan, ücretsiz ve filigransız bir video editörüdür: fotoğraflarınızı sırayla ekleyin, her birine yavaş belirme ya da kenardan kayarak gelme animasyonu, yakınlaştırma ya da kaydırma hareketi verin; müzik ve yazı ekleyin.",
            "Şiirli video hazırlamak için şiirinizi akan yazı olarak ekleyip kendi sesinizle okuyabilirsiniz. Sonuç TikTok, Reels ve Shorts için uygun 9:16 dikey MP4 dosyasıdır; programsız video oluşturmanın ve online slayt video hazırlamanın pratik bir yolu.",
          ],
        },
        featuresTitle: "Video editöründe neler var?",
        features: [
          { title: "Sahne sahne kurgu", text: "Fotoğraf, video ve renkli başlık kartları ekleyin; sürükleyerek sıralayın, her sahnenin süresini 0,1 saniyelik adımlarla ayarlayın. Yakınlaştırma, sahne boyunca hareket ve giriş animasyonlarıyla görüntüye hareket verin." },
          { title: "Yazı ve akan şiir", text: "Videoya en fazla 30 yazı ekleyin; her yazının konumu, stili, animasyonu ve zamanı ayrıdır. Akan yazı uzun şiirleri alttan yukarı kaydırır. Neon, 3B, etiket ve el yazısı gibi hazır stiller vardır." },
          { title: "Sinema ve eski film görünümleri", text: "Doğal Sinema, Canlı Sinema, Sıcak Sonbahar, Soğuk ve Sisli; Renkli Eski Film, Soluk Hatıra, Sepya ve Siyah Beyaz Film. Gren, kenar kararması, toz ve çizik, ışık titreşimi ve siyah sinema bantları." },
          { title: "Anlatım ve müzik", text: "Mikrofonla anlatım kaydedin, örneğin şiirinizi okuyun; Doğal, Net Anlatım ve Sıcak Şiir ses iyileştirmeleriyle gürültüyü azaltın. Müzik ya da ortam sesi ekleyip ses düzeyini ayarlayın." },
          { title: "MP4 çıktı", text: "Video 9:16 ve 30 kare/sn olarak Full HD (1080 × 1920) ya da destekleyen cihazlarda 4K (2160 × 3840) MP4 dosyası olarak üretilir; videoya filigran eklenmez. Toplam süre 10–240 saniye olmalıdır." },
          { title: "Otomatik kayıt ve yedek", text: "Projeniz tarayıcıda otomatik kaydedilir ve geri al / yinele desteklenir. Fotoğraf ve sesleri içeren yedeği .mavikadraj dosyası olarak indirip başka bir tarayıcıda açabilirsiniz." },
        ],
        stepsTitle: "Dikey video nasıl yapılır?",
        steps: [
          "Video Atölyesi'ni bilgisayarda güncel Chrome ya da Edge ile açın.",
          "+ Sahne Ekle ile fotoğraf ve videolarınızı seçin; sırayı ve süreleri ayarlayın.",
          "Yazı sekmesinden başlık ya da akan şiir ekleyin, Görünüm sekmesinden bir efekt seçin.",
          "Ses sekmesinden müzik ekleyin veya mikrofonla anlatım kaydedin.",
          "Videoyu İndir ile Full HD ya da 4K MP4 dosyanızı alın.",
        ],
        usesTitle: "Hangi videolar için uygun?",
        uses: ["Şiir ve hikâye videoları", "Reels, TikTok ve Shorts paylaşımları", "Anı ve aile videoları", "Ürün ve tanıtım videoları", "Etkinlik ve davet videoları", "Eğitim ve bilgilendirme içerikleri"],
        faqTitle: "Sık sorulan sorular",
        faq: [
          { q: "Video editörü ücretsiz mi, filigran ekliyor mu?", a: "Ücretsizdir ve üyelik gerektirmez. İndirdiğiniz videoya filigran ya da logo eklenmez." },
          { q: "Videolarım bir sunucuya yükleniyor mu?", a: "Hayır. Fotoğraf, video ve ses dosyalarınız cihazınızda kalır; video tarayıcınızda üretilir." },
          { q: "Hangi tarayıcıda çalışır?", a: "Bilgisayarda güncel Chrome ya da Edge önerilir. MP4 üretimi tarayıcının video kodlayıcısını kullanır; desteklenmeyen durumlarda WebM seçeneği sunulur." },
          { q: "Video ne kadar uzun olabilir?", a: "Dışa aktarılan videonun toplam süresi 10 ile 240 saniye arasında olmalıdır. Düzenleme sırasında bu sınır uygulanmaz." },
          { q: "Telefonda kullanabilir miyim?", a: "Video Atölyesi bilgisayar için hazırlanmıştır. Telefonlarda düzenleme ve dışa aktarma henüz doğrulanmadığı için bilgisayarda Chrome ya da Edge kullanmanızı öneririz." },
        ],
      },
      en: {
        meta: {
          title: "Free Video Editor – Make Videos from Photos | MK Digital Systems",
          description: "Turn your photos into videos with music, text and animation. A free, watermark-free video maker that runs in the browser; download MP4.",
        },
        eyebrow: "Free resource · Video",
        title: "Free Video Editor: Make Videos from Photos",
        lead: "With Mavi Kadraj · Video Atölyesi you arrange photos and clips scene by scene, add text, scrolling poems, music and your own voice-over, and download a 9:16 MP4 for vertical formats such as Reels, TikTok and Shorts. It runs in the browser and your files never leave your device.",
        highlights: ["9:16 vertical video", "Text and scrolling poems", "Cinema and vintage film looks", "Full HD or 4K MP4, no watermark"],
        intro: {
          title: "Make a photo video with music, or a poem video",
          paragraphs: [
            "You don't need to install software to turn photos into a video or make a photo slideshow with music. Video Atölyesi is a free, watermark-free video editor that runs in your browser: add your photos in order, give each one a fade-in or slide-in entrance and a zoom or pan, and add music and text.",
            "For a poem video, add the poem as scrolling text and read it in your own voice. The result is a 9:16 vertical MP4 for TikTok, Reels and Shorts: an easy way to make a slideshow video online.",
          ],
        },
        featuresTitle: "What does the video editor include?",
        features: [
          { title: "Scene-by-scene editing", text: "Add photos, clips and colour title cards; drag them into order and set each scene's length in 0.1-second steps. Bring images to life with zoom, motion and entrance animations." },
          { title: "Text and scrolling poems", text: "Add up to 30 text layers, each with its own position, style, animation and timing. Scrolling text moves long poems up the screen. Ready-made styles include neon, 3D, labels and handwriting." },
          { title: "Cinema and vintage film looks", text: "Natural Cinema, Vivid Cinema, Warm Autumn, Cool and Misty, colour vintage film, faded memory, sepia and black-and-white film, with grain, vignette, dust and scratches, flicker and black cinema bars." },
          { title: "Voice-over and music", text: "Record a voice-over with your microphone, for example a poem reading, and reduce noise with the Natural, Clear Narration and Warm Poem enhancements. Add music or ambient sound and set its volume." },
          { title: "MP4 export", text: "The video is rendered at 9:16 and 30 fps as a Full HD (1080 × 1920) or, on supported devices, 4K (2160 × 3840) MP4 file, with no watermark. The total length must be 10–240 seconds." },
          { title: "Autosave and backup", text: "Your project is saved automatically in the browser, with undo and redo. Download a backup with your photos and audio as a .mavikadraj file and open it in another browser." },
        ],
        stepsTitle: "How to make a vertical video",
        steps: [
          "Open Video Atölyesi on a computer with the latest Chrome or Edge.",
          "Choose your photos and clips with + Sahne Ekle (add scene); set the order and durations.",
          "Add a title or a scrolling poem in the text tab and pick a look.",
          "Add music or record a voice-over in the sound tab.",
          "Download your Full HD or 4K MP4 with Videoyu İndir (download video).",
        ],
        usesTitle: "What kind of videos?",
        uses: ["Poem and story videos", "Reels, TikTok and Shorts posts", "Memory and family videos", "Product and promo videos", "Event and invitation videos", "Educational content"],
        faqTitle: "Frequently asked questions",
        faq: [
          { q: "Is the video editor free? Does it add a watermark?", a: "It is free and needs no account. No watermark or logo is added to your video." },
          { q: "Are my videos uploaded to a server?", a: "No. Your photos, clips and audio stay on your device; the video is rendered in your browser." },
          { q: "Which browser do I need?", a: "The latest Chrome or Edge on a computer is recommended. MP4 export uses the browser's video encoder; a WebM option is offered where it is not supported." },
          { q: "How long can a video be?", a: "The exported video must be between 10 and 240 seconds long. The limit does not apply while editing." },
          { q: "Can I use it on my phone? Which language is the interface?", a: "Video Atölyesi is made for computers; editing and export on phones have not been verified yet. The interface is in Turkish." },
        ],
      },
    },
  },
  {
    id: "stok",
    resourceId: "mk-stok-takip",
    route: resourcePageRoutes.stok,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web browser",
    copy: {
      "tr": {
        "meta": {
          "title": "Ücretsiz Stok Takip Programı ve Excel Şablonu | MK Digital Systems",
          "description": "Ücretsiz stok takip programı: ürün, giriş-çıkış ve kritik stok takibi. Mevcut stok otomatik hesaplanır; Excel ve PDF olarak indirin. Üyelik gerekmez."
        },
        "eyebrow": "Ücretsiz kaynak · Stok takibi",
        "title": "Ücretsiz Stok Takip Programı ve Excel Stok Şablonu",
        "lead": "MK Stok Takip ile ürünlerinizi ve depo hareketlerinizi tarayıcıda bir tablo olarak takip edin. Giriş ve çıkışları kaydedin; mevcut stok, kritik stok uyarısı ve stok değeri kendiliğinden hesaplansın. Dilediğinizde formülleri hazır Excel dosyası ya da PDF alın. Üyelik, kurulum ve ücret yok.",
        "highlights": [
          "Ürün ve stok hareketleri",
          "Mevcut stok otomatik",
          "Kritik stok uyarısı",
          "Excel ve PDF çıktısı"
        ],
        "intro": {
          "title": "Stok takip Excel şablonu mu, stok takip programı mı?",
          "paragraphs": [
            "Ücretsiz bir stok takip Excel şablonu arıyorsanız iki seçeneğiniz var: formülleri hazır boş Excel şablonunu indirip doğrudan Excel'de doldurabilir ya da MK Stok Takip'i tarayıcıda açıp stoğunuzu tablo olarak takip edebilirsiniz. İkisi aynı düzeni kullanır; uygulamadan aldığınız Excel çıktısı, kayıtlarınızla dolu aynı şablondur.",
            "Depo ve malzeme takibi için ürünleri stok koduyla ekleyin, giriş ve çıkışları tarih ve belge numarasıyla kaydedin. Mevcut stok; açılış stoğu, girişler ve çıkışlardan hesaplanır, kritik seviyeye inen ürünler kırmızıyla işaretlenir. Küçük işletmeler, şantiyeler ve atölyeler için basit, ücretsiz bir depo takip programıdır."
          ]
        },
        "featuresTitle": "Stok takip programında neler var?",
        "features": [
          {
            "title": "Ürün ve stok kartları",
            "text": "Stok kodu, ürün adı, birim, açılış stoğu, kritik stok ve birim fiyatla ürünlerinizi ekleyin. Aynı stok kodu iki üründe kullanılamaz; arama ile ürünü hemen bulursunuz."
          },
          {
            "title": "Giriş ve çıkış hareketleri",
            "text": "Her hareketi tarih, belge/fiş numarası ve açıklamayla kaydedin. Ürünü seçince mevcut stoğu görürsünüz; çıkış stoğu eksiye düşürecekse onayınız istenir."
          },
          {
            "title": "Otomatik hesap",
            "text": "Toplam giriş, toplam çıkış, mevcut stok (açılış + giriş − çıkış) ve stok değeri (mevcut stok × birim fiyat) kendiliğinden hesaplanır; toplam stok değeri üstte görünür."
          },
          {
            "title": "Kritik stok uyarısı",
            "text": "Mevcut stok kritik seviyeye eşit ya da altına inince ürün “Kritik” olarak işaretlenir. “Kritik olanlar” filtresiyle sipariş gereken ürünleri tek bakışta görürsünüz."
          },
          {
            "title": "Excel ve PDF",
            "text": "Stok listesi ve hareketler, iki sayfalı ve formülleri hazır bir Excel dosyası olarak iner; Excel'de yeni satır ekleyerek devam edebilirsiniz. Yazdır / PDF ile A4 çıktı alın."
          },
          {
            "title": "Gizlilik ve yedek",
            "text": "Kayıtlar yalnızca tarayıcınızda saklanır, sunucuya gönderilmez. JSON yedeğiyle verilerinizi başka bir tarayıcıya ya da bilgisayara taşıyabilirsiniz."
          }
        ],
        "stepsTitle": "Stok takibi nasıl yapılır?",
        "steps": [
          "MK Stok Takip'i tarayıcıda açın ya da HTML dosyasını indirip bilgisayarınızda çalıştırın.",
          "Stok Listesi'nden ürünlerinizi stok kodu ve açılış stoğuyla ekleyin; isterseniz kritik stok ve birim fiyat girin.",
          "Hareketler bölümünde her girişi ve çıkışı tarih ve belge numarasıyla kaydedin.",
          "Stok Listesi'nde mevcut stoğu ve kritik ürünleri izleyin.",
          "Excel indir ya da Yazdır / PDF ile çıktınızı alın."
        ],
        "usesTitle": "Kimler için uygun?",
        "uses": [
          "Depo ve ambar takibi",
          "Şantiye malzeme takibi",
          "Mağaza ve market stokları",
          "Atölye ve üretim malzemeleri",
          "Yedek parça takibi",
          "Ofis ve sarf malzemeleri"
        ],
        "faqTitle": "Sık sorulan sorular",
        "faq": [
          {
            "q": "Stok takip programı ücretsiz mi?",
            "a": "Evet. MK Digital Systems tarafından ücretsiz sunulur; üyelik, abonelik ya da kurulum gerekmez."
          },
          {
            "q": "Stok takip Excel şablonunu indirebilir miyim?",
            "a": "Evet. “Excel Olarak İndir” ile formülleri hazır, boş stok takip şablonunu indirebilirsiniz. Stok Listesi ve Stok Hareketleri sayfaları, açılır listeler ve kritik stok renklendirmesi hazırdır."
          },
          {
            "q": "Mevcut stok nasıl hesaplanıyor?",
            "a": "Açılış stoğu + toplam giriş − toplam çıkış. Bir hareketi silerseniz ya da ürünün açılış stoğunu düzeltirseniz mevcut stok yeniden hesaplanır."
          },
          {
            "q": "Telefonda kullanabilir miyim?",
            "a": "Telefonda web sürümünü tarayıcıdan kullanabilirsiniz. İndirilen HTML dosyası masaüstü içindir; Android ve iOS'ta yerel HTML açma ve kayıt desteği tarayıcıya göre değişir."
          },
          {
            "q": "Verilerim nerede saklanıyor?",
            "a": "Yalnızca kullandığınız tarayıcıda; hiçbir sunucuya gönderilmez. Web ve indirilen HTML sürümleri ayrı kayıt tutar; verilerinizi Ayarlar'daki JSON yedeğiyle taşıyın ve düzenli yedek alın."
          }
        ]
      },
      "en": {
        "meta": {
          "title": "Free Stock Tracking App and Excel Template | MK Digital Systems",
          "description": "Free stock tracking app: products, stock in and out, and critical stock alerts. Current stock is calculated for you; export to Excel or PDF. No sign-up."
        },
        "eyebrow": "Free resource · Stock tracking",
        "title": "Free Stock Tracking App and Excel Stock Template",
        "lead": "With MK Stok Takip you track your products and warehouse movements as a table in your browser. Record stock in and out; current stock, critical-stock alerts and stock value are calculated for you. Export a formula-ready Excel file or a PDF whenever you need. No account, installation or fee.",
        "highlights": [
          "Products and stock movements",
          "Current stock calculated",
          "Critical stock alerts",
          "Excel and PDF output"
        ],
        "intro": {
          "title": "A stock tracking Excel template or an app?",
          "paragraphs": [
            "Looking for a free stock tracking Excel template? You can download the blank, formula-ready Excel template and fill it in Excel, or open MK Stok Takip in your browser and track your stock as a table. Both use the same layout; the app's Excel export is that template filled with your records.",
            "Add products with a stock code and record each movement with a date and document number. Current stock is calculated from the opening stock, stock in and stock out, and items at critical level are highlighted in red. A simple, free inventory tool for small businesses, construction sites and workshops."
          ]
        },
        "featuresTitle": "What does the stock tracking app include?",
        "features": [
          {
            "title": "Products",
            "text": "Add products with stock code, name, unit, opening stock, critical level and unit price. A stock code can only be used once, and search finds any product quickly."
          },
          {
            "title": "Stock in and out",
            "text": "Record each movement with date, document number and note. Selecting a product shows its current stock; you are asked to confirm if an issue would take stock below zero."
          },
          {
            "title": "Automatic calculation",
            "text": "Total in, total out, current stock (opening + in − out) and stock value (current stock × unit price) are calculated for you, with the total stock value at the top."
          },
          {
            "title": "Critical stock alerts",
            "text": "When current stock reaches the critical level the item is marked “Kritik”; the critical filter shows what needs reordering at a glance."
          },
          {
            "title": "Excel and PDF",
            "text": "The stock list and movements download as a two-sheet, formula-ready Excel file you can keep extending in Excel. Print or save an A4 PDF."
          },
          {
            "title": "Privacy and backup",
            "text": "Records stay in your browser and are never sent to a server. Move them to another browser or computer with a JSON backup."
          }
        ],
        "stepsTitle": "How to track stock",
        "steps": [
          "Open MK Stok Takip in your browser, or download the HTML file and run it on your computer.",
          "Add your products with a stock code and opening stock; optionally set a critical level and unit price.",
          "Record every stock in and out with a date and document number in the movements section.",
          "Watch current stock and critical items in the stock list.",
          "Export to Excel or print a PDF."
        ],
        "usesTitle": "Who is it for?",
        "uses": [
          "Warehouse and storeroom tracking",
          "Construction site materials",
          "Shop and market stock",
          "Workshop and production materials",
          "Spare parts",
          "Office supplies"
        ],
        "faqTitle": "Frequently asked questions",
        "faq": [
          {
            "q": "Is the stock tracking app free?",
            "a": "Yes. MK Digital Systems offers it free of charge; no account, subscription or installation is needed."
          },
          {
            "q": "Can I download a stock tracking Excel template?",
            "a": "Yes. “Excel Olarak İndir” downloads a blank, formula-ready stock template with stock list and movements sheets, drop-down lists and critical-stock highlighting. The template is in Turkish."
          },
          {
            "q": "How is current stock calculated?",
            "a": "Opening stock + total in − total out. Deleting a movement or correcting the opening stock recalculates it."
          },
          {
            "q": "Can I use it on my phone?",
            "a": "Use the web version in your phone's browser. The downloaded HTML file is meant for desktops; local HTML and storage support on Android and iOS depends on the browser."
          },
          {
            "q": "Where is my data stored? Which language is the interface?",
            "a": "Only in the browser you use; it is never sent to a server. Use the JSON backup to move it. The interface is in Turkish."
          }
        ]
      }
    },
  },
  {
    id: "gelir-gider",
    resourceId: "mk-gelir-gider",
    route: resourcePageRoutes["gelir-gider"],
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web browser",
    copy: {
      "tr": {
        "meta": {
          "title": "Ücretsiz Gelir Gider Tablosu ve Takip Programı | MK Digital Systems",
          "description": "Gelir ve giderlerinizi ücretsiz takip edin: bakiye, aylık özet ve kategori dağılımı otomatik hesaplanır. Excel gelir gider tablosu ve PDF çıktısı; üyelik yok."
        },
        "eyebrow": "Ücretsiz kaynak · Gelir gider",
        "title": "Ücretsiz Gelir Gider Tablosu ve Takip Programı",
        "lead": "MK Gelir Gider ile gelir ve giderlerinizi tarih, kategori ve ödeme şekliyle kaydedin; bakiye, aylık özet ve kategori dağılımı kendiliğinden hesaplansın. Kayıtlarınızı formülleri hazır Excel gelir gider tablosu ya da PDF olarak alın. Üyelik, kurulum ve ücret yok.",
        "highlights": [
          "Gelir ve gider kayıtları",
          "Bakiye otomatik",
          "Aylık ve kategori özeti",
          "Excel ve PDF çıktısı"
        ],
        "intro": {
          "title": "Excel gelir gider tablosu ya da online gelir gider takibi",
          "paragraphs": [
            "Ücretsiz bir gelir gider tablosu arıyorsanız, formülleri hazır boş Excel şablonunu indirip doğrudan Excel'de kullanabilir ya da MK Gelir Gider'i tarayıcıda açarak gelir ve giderlerinizi online takip edebilirsiniz. Uygulamadan aldığınız Excel çıktısı, kayıtlarınızla dolu aynı tablodur.",
            "Kasa defteri gibi her işlemi tarihiyle kaydedin; her satırda kalan bakiye, üstte toplam gelir, toplam gider ve net görünür. Aylık Özet, seçtiğiniz yılın her ayını ve kategorilere göre harcamalarınızı gösterir. Esnaf, küçük işletmeler ve ev bütçesi için basit, ücretsiz bir gelir gider programıdır."
          ]
        },
        "featuresTitle": "Gelir gider programında neler var?",
        "features": [
          {
            "title": "Gelir ve gider kayıtları",
            "text": "Her işlemi tarih, tutar, açıklama, kategori, ödeme şekli ve notla kaydedin; kayıtları düzenleyin ya da silin. Kategoriyi listeden seçebilir ya da kendiniz yazabilirsiniz."
          },
          {
            "title": "Otomatik bakiye",
            "text": "Her satırda o tarihe kadarki gelir − gider bakiyesi görünür. Eksiye düşen bakiye kırmızıyla gösterilir."
          },
          {
            "title": "Dönem ve arama",
            "text": "Bir ay seçerek o döneme ait kayıtları ve toplamları görün; gelir ya da gider filtresiyle ve aramayla aradığınız kaydı bulun."
          },
          {
            "title": "Aylık ve kategori özeti",
            "text": "Aylık Özet, seçtiğiniz yılın 12 ayı için gelir, gider, net ve işlem sayısını; ayrıca kategorilere göre toplamları gösterir."
          },
          {
            "title": "Excel ve PDF",
            "text": "Kayıtlar ve aylık özet, formülleri hazır iki sayfalı Excel dosyası olarak iner; Excel'de yeni satır ekleyerek devam edebilirsiniz. Yazdır / PDF ile A4 çıktı alın."
          },
          {
            "title": "Gizlilik ve yedek",
            "text": "Kayıtlar yalnızca tarayıcınızda saklanır, sunucuya gönderilmez. JSON yedeğiyle verilerinizi başka bir tarayıcıya taşıyabilirsiniz."
          }
        ],
        "stepsTitle": "Gelir gider takibi nasıl yapılır?",
        "steps": [
          "MK Gelir Gider'i tarayıcıda açın ya da HTML dosyasını indirip bilgisayarınızda çalıştırın.",
          "“+ Gelir ekle” ya da “+ Gider ekle” ile tarih, tutar ve açıklama girin; isterseniz kategori ve ödeme şekli seçin.",
          "Kayıtlar ekranında bakiyeyi ve seçtiğiniz ayın toplamlarını izleyin.",
          "Aylık Özet'ten yılın aylara ve kategorilere göre dağılımına bakın.",
          "Excel indir ya da Yazdır / PDF ile çıktınızı alın."
        ],
        "usesTitle": "Kimler için uygun?",
        "uses": [
          "Esnaf ve küçük işletmeler",
          "Kasa defteri tutanlar",
          "Serbest çalışanlar",
          "Ev ve aile bütçesi",
          "Dernek ve site yönetimleri",
          "Proje ve etkinlik bütçeleri"
        ],
        "faqTitle": "Sık sorulan sorular",
        "faq": [
          {
            "q": "Gelir gider programı ücretsiz mi?",
            "a": "Evet. MK Digital Systems tarafından ücretsiz sunulur; üyelik, abonelik ya da kurulum gerekmez."
          },
          {
            "q": "Excel gelir gider tablosunu indirebilir miyim?",
            "a": "Evet. “Excel Olarak İndir” ile formülleri hazır, boş gelir gider tablosunu indirebilirsiniz: bakiye, toplamlar ve 12 aylık özet hazırdır; yılı değiştirdiğinizde özet yeniden hesaplanır."
          },
          {
            "q": "Muhasebe ya da vergi hesabı yapıyor mu?",
            "a": "Hayır. MK Gelir Gider gelir ve giderlerinizi takip etmek içindir; resmî muhasebe kaydı, vergi ya da e-fatura işlemi yapmaz."
          },
          {
            "q": "Telefonda kullanabilir miyim?",
            "a": "Telefonda web sürümünü tarayıcıdan kullanabilirsiniz. İndirilen HTML dosyası masaüstü içindir; Android ve iOS'ta yerel HTML açma ve kayıt desteği tarayıcıya göre değişir."
          },
          {
            "q": "Verilerim nerede saklanıyor?",
            "a": "Yalnızca kullandığınız tarayıcıda; hiçbir sunucuya gönderilmez. Web ve indirilen HTML sürümleri ayrı kayıt tutar; verilerinizi Ayarlar'daki JSON yedeğiyle taşıyın ve düzenli yedek alın."
          }
        ]
      },
      "en": {
        "meta": {
          "title": "Free Income and Expense Tracker and Excel Sheet | MK Digital Systems",
          "description": "Track income and expenses for free: running balance, monthly summary and category totals are calculated for you. Excel income and expense sheet and PDF; no sign-up."
        },
        "eyebrow": "Free resource · Income and expenses",
        "title": "Free Income and Expense Tracker and Excel Sheet",
        "lead": "With MK Gelir Gider you record income and expenses with date, category and payment method; the running balance, monthly summary and category breakdown are calculated for you. Export your records as a formula-ready Excel income and expense sheet or a PDF. No account, installation or fee.",
        "highlights": [
          "Income and expense records",
          "Running balance",
          "Monthly and category summary",
          "Excel and PDF output"
        ],
        "intro": {
          "title": "An Excel income and expense sheet, or online tracking",
          "paragraphs": [
            "Looking for a free income and expense spreadsheet? Download the blank, formula-ready Excel template and use it in Excel, or open MK Gelir Gider in your browser and track income and expenses online. The app's Excel export is the same sheet filled with your records.",
            "Record each transaction with its date like a cash book; every row shows the balance, with total income, total expenses and net at the top. The monthly summary shows every month of the chosen year and your totals by category. A simple, free tool for small businesses, freelancers and household budgets."
          ]
        },
        "featuresTitle": "What does the income and expense tracker include?",
        "features": [
          {
            "title": "Income and expense records",
            "text": "Record each transaction with date, amount, description, category, payment method and note; edit or delete records. Pick a category from the list or type your own."
          },
          {
            "title": "Running balance",
            "text": "Every row shows the income − expense balance up to that date. A negative balance is shown in red."
          },
          {
            "title": "Periods and search",
            "text": "Choose a month to see its records and totals; filter by income or expense and search to find a record."
          },
          {
            "title": "Monthly and category summary",
            "text": "The monthly summary shows income, expenses, net and the number of transactions for all 12 months of the chosen year, plus totals by category."
          },
          {
            "title": "Excel and PDF",
            "text": "Records and the monthly summary download as a two-sheet, formula-ready Excel file you can keep extending in Excel. Print or save an A4 PDF."
          },
          {
            "title": "Privacy and backup",
            "text": "Records stay in your browser and are never sent to a server. Move them to another browser with a JSON backup."
          }
        ],
        "stepsTitle": "How to track income and expenses",
        "steps": [
          "Open MK Gelir Gider in your browser, or download the HTML file and run it on your computer.",
          "Use “+ Gelir ekle” (income) or “+ Gider ekle” (expense) to enter date, amount and description; optionally a category and payment method.",
          "Follow the balance and the selected month's totals in the records view.",
          "See the year by month and by category in the monthly summary.",
          "Export to Excel or print a PDF."
        ],
        "usesTitle": "Who is it for?",
        "uses": [
          "Shops and small businesses",
          "Cash book keeping",
          "Freelancers",
          "Household budgets",
          "Associations and building management",
          "Project and event budgets"
        ],
        "faqTitle": "Frequently asked questions",
        "faq": [
          {
            "q": "Is the income and expense tracker free?",
            "a": "Yes. MK Digital Systems offers it free of charge; no account, subscription or installation is needed."
          },
          {
            "q": "Can I download an Excel income and expense sheet?",
            "a": "Yes. “Excel Olarak İndir” downloads a blank, formula-ready sheet with running balance, totals and a 12-month summary that recalculates when you change the year. The template is in Turkish."
          },
          {
            "q": "Does it do accounting or tax?",
            "a": "No. MK Gelir Gider is for tracking income and expenses; it does not produce official accounting records, tax calculations or e-invoices."
          },
          {
            "q": "Can I use it on my phone?",
            "a": "Use the web version in your phone's browser. The downloaded HTML file is meant for desktops; local HTML and storage support on Android and iOS depends on the browser."
          },
          {
            "q": "Where is my data stored? Which language is the interface?",
            "a": "Only in the browser you use; it is never sent to a server. Use the JSON backup to move it. The interface is in Turkish."
          }
        ]
      }
    },
  },
];

export function getResourcePage(id: ResourcePageId): ResourcePage {
  return resourcePages.find((page) => page.id === id)!;
}
export function resourcePageBySlug(slug: string): ResourcePage | undefined {
  return resourcePages.find((page) => page.route === `/free-resources/${slug}`);
}
export function resourcePageSlug(page: ResourcePage): string {
  return page.route.replace("/free-resources/", "");
}
export function isResourcePageLocale(locale: string): locale is ResourcePageLocale {
  return (resourcePageLocales as readonly string[]).includes(locale);
}
