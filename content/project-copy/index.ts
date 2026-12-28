import type { Locale } from "@/config/i18n";
import type { ProjectId } from "@/content/projects";

export type ProjectCopy = {
  name?: string;
  industry: string;
  summary: string;
  description?: string;
  headline?: string;
  problem?: string;
  solution?: string;
  modules?: string[];
  alt?: string;
  parts?: Record<string, { name: string; description: string }>;
};

export type ProjectCopyBook = Record<ProjectId, ProjectCopy>;

const tr: ProjectCopyBook = {
  "saha-santiye": {
    industry: "TELEKOM & SAHA OPERASYONLARI",
    summary: "Proje, ekip, personel, araç, depo, hakediş ve saha kayıtlarını aynı çalışma alanında birleştiren operasyon sistemi.",
    headline: "Sahadaki iş, ofiste aynı anda görünsün.",
    problem: "Günlük işler, ekipler, malzeme hareketleri ve hakediş kayıtları ayrı tablolara dağıldığında güncel durum geç görünür.",
    solution: "MK OPS; proje, ekip, personel, günlük plan, araç, depo ve hakediş kayıtlarını rol bazlı bir web panelinde bir araya getirir.",
    modules: ["Proje ve ekip yönetimi", "Personel ve puantaj", "Araç ve depo kayıtları", "Hakediş ve işlem geçmişi"],
    alt: "MK OPS panelinde örnek verilerle operasyon genel bakış ekranı",
  },
  "mk-adisyon": {
    industry: "RESTORAN & KAFE",
    summary: "Garson, mutfak ve kasa için mobil uygulama ile işletme yönetimi için web panelini birleştiren adisyon ürünü.",
    headline: "İlk siparişten hesabın kapanışına.",
    problem: "Garson, mutfak ve kasa aynı siparişin hangi aşamada olduğunu görebilmelidir.",
    solution: "MK Adisyon, mobil sipariş akışını mutfak ve kasa ekranlarıyla; işletme operasyonunu web yönetim paneliyle birleştirir.",
    modules: ["Garson", "Mutfak", "Kasa", "Web yönetim paneli", "Android uygulama"],
    alt: "MK Adisyon Android uygulamasında masa durumları ekranı",
    parts: {
      web: { name: "Web yönetim paneli", description: "İşletme, kasa ve operasyon yönetimi." },
      mobile: { name: "Mobil uygulama", description: "Garson, mutfak ve kasa akışları için Google Play uygulaması." },
    },
  },
  "mk-farm": {
    industry: "TARIM & HAYVANCILIK",
    summary: "Çiftlik kayıtlarını, hayvan geçmişini ve günlük tarımsal operasyonları bir araya getiren yönetim ürünü.",
    headline: "Çiftlik kayıtları tek yerde.",
    problem: "Bireysel hayvan kayıtları ve günlük işler farklı yerlerde tutulduğunda izlenebilirlik zorlaşır.",
    solution: "MK Farm, çiftlik kayıtlarını ve doğrulanmış operasyon bilgilerini sade bir yönetim akışında toplar.",
    modules: ["Çiftlik kayıtları", "Hayvan geçmişi", "Günlük operasyonlar"],
    alt: "MK Farm uygulamasının genel bakış ekranı",
  },
  "mk-resepsiyon": {
    industry: "KONAKLAMA",
    summary: "Otel ve pansiyonlarda oda planı, misafir giriş çıkışı ve resepsiyon işlemlerini bağlayan yönetim ürünü.",
    headline: "Resepsiyonda daha sakin bir gün.",
    problem: "Oda durumu, misafir kaydı ve tahsilat aynı operasyonun parçalarıdır.",
    solution: "MK Resepsiyon, doğrulanan oda ve misafir işlemlerini tek yönetim panelinde görünür kılar.",
    modules: ["Oda planı", "Misafir giriş çıkışı", "Resepsiyon paneli"],
    alt: "MK Resepsiyon panelinde örnek verilerle genel bakış ekranı",
  },
  aura: { industry: "MOBİL UYGULAMA", summary: "Kişisel günlük, anı ve duygu kayıtlarını bir araya getiren Android uygulaması.", alt: "Aura Günlük uygulamasında bugün, duygu ve takvim ekranları" },
  "mavi-kadraj-ile-ogreniyorum": { industry: "MOBİL EĞİTİM", summary: "Çocukların renkleri ve sayıları sade görsellerle öğrenmesine yardımcı olan Android uygulaması.", alt: "Mavi Kadrajla Öğreniyorum uygulamasında renkleri öğrenme ekranı" },
  "bebegimin-ilk-yili": { industry: "DİJİTAL HATIRA", summary: "Bebek anılarını, ilkleri, fotoğraf ve videoları bir zaman tünelinde bir araya getiren Android uygulaması.", alt: "Bebeğimin İlk Yılı Android uygulamasının ana ekranı" },
  namehub: { industry: "İSİM KEŞİF PLATFORMU", summary: "İsim anlamları ve farklı kullanım alanları için isim keşfi sunan kapsamlı web platformu.", alt: "Namehub ana sayfası" },
  "mavi-kadraj-arsiv": { industry: "FOTOĞRAF PLATFORMU", summary: "Doğa ve gezi fotoğraflarını konu ve kategori odaklı sunan görsel içerik platformu.", alt: "Mavi Kadraj fotoğraf platformunun ana sayfası" },
  "kadraj-rotam": { industry: "FOTOĞRAF ROTALARI", summary: "Fotoğraf rotaları, saha notları ve keşif rehberleri sunan web platformu.", alt: "Kadraj Rotam ana sayfası" },
  anlati: { industry: "MARKA HİKÂYESİ", summary: "Marka hikâyesi ve web sitesi metinleri hazırlayan kendi hizmetimizin sitesi.", alt: "Anlatı sitesinin açılış ekranı" },
};

const translations: Record<Exclude<Locale, "tr">, Record<ProjectId, ProjectCopy>> = {
  en: {
    "saha-santiye": { industry: "FIELD OPERATIONS", summary: "An operations system bringing project, team, staff, vehicle, warehouse and progress-payment records together.", alt: "MK OPS dashboard with sample data showing the operations overview", headline: "Field work, visible in the office as it happens.", problem: "When daily jobs, crews, material movements and progress-payment records are scattered across separate sheets, the current status shows up late.", solution: "MK OPS brings projects, crews, staff, daily plans, vehicles, warehouse and progress-payment records together in one role-based web panel.", modules: ["Project and crew management","Staff and timesheets","Vehicle and warehouse records","Progress payments and audit history"] },
    "mk-adisyon": { industry: "RESTAURANT & CAFE", summary: "An order product combining a mobile app for waiter, kitchen and cashier flows with a web management panel.", alt: "Table status screen in the MK Adisyon Android application", headline: "From the first order to closing the bill.", problem: "Waiter, kitchen and cashier must all see which stage the same order is in.", solution: "MK Adisyon joins the mobile order flow with kitchen and cashier screens, and business operations with a web management panel.", modules: ["Waiter","Kitchen","Cashier","Web management panel","Android app"], parts: {"web":{"name":"Web management panel","description":"Business, cashier and operations management."},"mobile":{"name":"Mobile app","description":"Google Play app for waiter, kitchen and cashier flows."}} },
    "mk-farm": { industry: "AGRICULTURE", summary: "A management product for farm records, animal history and daily agricultural operations.", alt: "Overview screen of the MK Farm app", headline: "Farm records in one place.", problem: "When individual animal records and daily jobs are kept in different places, traceability suffers.", solution: "MK Farm gathers farm records and verified operational information in a simple management flow.", modules: ["Farm records","Animal history","Daily operations"] },
    "mk-resepsiyon": { industry: "HOSPITALITY", summary: "A management product connecting room status, guest check-in and reception operations.", alt: "MK Resepsiyon panel overview screen with sample data", headline: "A calmer day at reception.", problem: "Room status, guest records and payments are parts of the same operation.", solution: "MK Resepsiyon makes verified room and guest operations visible in a single management panel.", modules: ["Room plan","Guest check-in and check-out","Reception panel"] },
    aura: { industry: "MOBILE APP", summary: "An Android app for personal journal, memory and mood entries.", alt: "Aura Journal app showing today, mood and calendar screens" },
    "mavi-kadraj-ile-ogreniyorum": { industry: "MOBILE LEARNING", summary: "An Android app helping children learn colors and numbers through simple visuals.", alt: "Color learning screen in the Mavi Kadrajla Öğreniyorum Android application" },
    "bebegimin-ilk-yili": { industry: "DIGITAL KEEPSAKES", summary: "An Android app that brings a baby's memories, firsts, photos and videos together in a timeline.", alt: "Home screen of the Bebeğimin İlk Yılı Android application" },
    namehub: { industry: "NAME DISCOVERY", summary: "A broad web platform for name meanings and discovery across different uses.", alt: "Namehub home page" },
    "mavi-kadraj-arsiv": { industry: "PHOTOGRAPHY PLATFORM", summary: "A visual platform presenting nature and travel photography by topic and category.", alt: "Home page of the Mavi Kadraj photography platform" },
    "kadraj-rotam": { industry: "PHOTO ROUTES", summary: "A web platform for photography routes, field notes and discovery guides.", alt: "Kadraj Rotam home page" },
    anlati: { industry: "BRAND STORIES", summary: "The site of our own service for brand stories and website copy.", alt: "Opening screen of the Anlatı site" },
  },
};

const books: Record<Locale, ProjectCopyBook> = {
  tr,
  en: translations.en,
};

export function getProjectCopy(locale: Locale, id: ProjectId): ProjectCopy {
  return books[locale][id];
}
