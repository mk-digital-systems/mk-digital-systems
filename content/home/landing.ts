import type { Locale } from "@/config/i18n";
import type { SolutionId } from "@/content/solutions";

/** The works on the home page, in the order Mustafa chose on 2026-12-28. The id is also the address: /tr#mk-ops. */
export type HomeWorkId = "mk-ops" | "aksamsefasi" | "mavi-kadraj" | "bebegimin-ilk-yili" | "anlati" | "mk-resepsiyon";
type HomeWork = { name: string; text: string; link: string; alt: string };

export type LandingCopy = {
  hero: { title: [string, string]; description: string; works: string; invite: string; atlas: string; kadraj: string; sound: string };
  what: { title: string; tabs: string; items: Record<SolutionId, string> };
  how: { title: string };
  rules: { title: string; text: string; items: { name: string; text: string }[] };
  works: { title: string; items: Record<HomeWorkId, HomeWork>; demos: string };
  prices: { title: string };
  free: string;
};

/** Texts written for the home page. Services, process, prices, questions and contact come from their own content files. */
const books: Record<Locale, LandingCopy> = {
  tr: {
    hero: {
      title: ["Dijital dünyanın sınırı mı?", "Hayal ettiğiniz yere kadar."],
      description: "İşletmenize özel yazılım, mobil uygulama ve web sitesi geliştiriyoruz.",
      works: "Çalışmaları gör",
      invite: "Biz bir harita hayal ettik. Bir de kadraj.",
      atlas: "Haritada keşfet",
      kadraj: "Yakından bak",
      sound: "Deklanşör sesi",
    },
    what: {
      title: "Ne yapıyoruz?",
      tabs: "Hizmetler",
      items: { custom: "Özel yazılımı inceleyin", web: "Web tasarımı inceleyin", mobile: "Mobil uygulamayı inceleyin", business: "Yönetim sistemlerini inceleyin" },
    },
    how: { title: "Nasıl yapıyoruz?" },
    rules: {
      title: "Çalışma disiplinimiz",
      text: "Net kapsam, şeffaf süreç, sürdürülebilir mimari.",
      items: [
        { name: "Şeffaflık", text: "Kapsam, süre ve maliyet baştan konuşulur." },
        { name: "Disiplin", text: "Süreçte ve kodda tutarlılık." },
        { name: "Sadelik", text: "Gereksiz karmaşıklık yok, bakımı kolay kod." },
        { name: "Performans", text: "Hızlı açılan, verimli sistemler." },
        { name: "Güvenlik", text: "Temel güvenlik uygulamaları her projede." },
      ],
    },
    works: {
      title: "Çalışmalar",
      demos: "Demo web siteleri",
      items: {
        "mk-ops": { name: "MK OPS", text: "Saha ekipleri için proje, puantaj, malzeme, araç ve hakediş tek panelde.", link: "MK OPS’yi incele", alt: "MK OPS genel bakış ekranı, örnek verilerle" },
        aksamsefasi: { name: "Akşamsefası", text: "Düğün ve davet salonu için web sitesi. Örnek proje.", link: "Siteyi aç", alt: "Akşamsefası Davet Evi örnek sitesinden, balo salonunda dans eden çift" },
        "mavi-kadraj": { name: "Mavi Kadraj", text: "Doğa fotoğrafçılığı, seçilmiş kareler ve görsel anlatılar.", link: "Siteyi aç", alt: "Mavi Kadraj sitesinden, gün batımında fotoğraf çeken biri" },
        "bebegimin-ilk-yili": { name: "Bebeğimin İlk Yılı", text: "Bebek anılarını bir araya getiren Android uygulaması. Google Play’de yayında.", link: "Uygulamayı incele", alt: "Bebeğimin İlk Yılı uygulamasının ana ekranı" },
        anlati: { name: "Anlatı", text: "Marka hikâyesi ve web sitesi metinleri.", link: "Siteyi aç", alt: "Anlatı sitesinin açılış ekranı" },
        "mk-resepsiyon": { name: "MK Resepsiyon", text: "Otel ve pansiyonlar için oda, misafir ve tahsilat takibi. Demo.", link: "Ürünü incele", alt: "MK Resepsiyon genel bakış ekranı, örnek verilerle" },
      },
    },
    prices: { title: "Başlangıç fiyatları" },
    free: "Ücretsiz kaynaklarımıza göz atın",
  },
  en: {
    hero: {
      title: ["Where does the digital world end?", "As far as you can imagine."],
      description: "We build custom software, mobile apps and websites for your business.",
      works: "See our work",
      invite: "We imagined a map. And a frame.",
      atlas: "Explore the map",
      kadraj: "Look closer",
      sound: "Shutter sound",
    },
    what: {
      title: "What we do",
      tabs: "Services",
      items: { custom: "Explore custom software", web: "Explore web design", mobile: "Explore mobile apps", business: "Explore management systems" },
    },
    how: { title: "How we work" },
    rules: {
      title: "Our working discipline",
      text: "Clear scope, open process, sustainable architecture.",
      items: [
        { name: "Openness", text: "Scope, time and cost are discussed at the start." },
        { name: "Discipline", text: "Consistency in the process and in the code." },
        { name: "Simplicity", text: "No needless complexity, code that is easy to maintain." },
        { name: "Performance", text: "Fast, efficient systems." },
        { name: "Security", text: "Basic security practices in every project." },
      ],
    },
    works: {
      title: "Work",
      demos: "Demo websites",
      items: {
        "mk-ops": { name: "MK OPS", text: "Projects, timesheets, materials, vehicles and progress payments for field crews in one panel.", link: "Explore MK OPS", alt: "MK OPS overview screen with sample data" },
        aksamsefasi: { name: "Akşamsefası", text: "Website for a wedding and event venue. Sample project.", link: "Open the site", alt: "Couple dancing in the ballroom, from the Akşamsefası sample site" },
        "mavi-kadraj": { name: "Mavi Kadraj", text: "Nature photography, selected frames and visual stories.", link: "Open the site", alt: "Someone taking a photo at sunset, from the Mavi Kadraj site" },
        "bebegimin-ilk-yili": { name: "Bebeğimin İlk Yılı", text: "An Android app that brings a baby’s memories together. Available on Google Play.", link: "Open on Google Play", alt: "Home screen of the Bebeğimin İlk Yılı app" },
        anlati: { name: "Anlatı", text: "Brand stories and website copy.", link: "Open the site", alt: "Opening screen of the Anlatı site" },
        "mk-resepsiyon": { name: "MK Resepsiyon", text: "Rooms, guests and payments for hotels and guest houses. Demo.", link: "See the product", alt: "MK Resepsiyon overview screen with sample data" },
      },
    },
    prices: { title: "Pricing" },
    free: "Take a look at our free resources",
  },
};
export const getLandingCopy = (locale: Locale): LandingCopy => books[locale];
