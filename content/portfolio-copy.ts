import { listedProducts, type ProductId } from "./products";

/** Turkish copy of the product portfolio, shared by the home page and /calismalar. */
export const portfolioCopy = {
  label: `${listedProducts.length} ÜRÜN`,
  title: "Sahadan mobil deneyimlere, odaklı bir ürün portföyü.",
  description: "MK OPS amiral gemimizdir. Diğer ürünler işletme yönetimi, mobil uygulamalar ve web platformları olarak sıralanır.",
  demos: {
    label: "DEMOLAR",
    title: "Demo Web Siteleri ve Konsept Çalışmalar",
    text: "Tasarım ve geliştirme yaklaşımımızı gösteren demo web siteleri ve kendi içerik projelerimiz. Bunlar müşteri referansı değildir.",
    link: "Demoları Gör",
  },
};

export const applicationIds: ReadonlySet<ProductId> = new Set<ProductId>(["mk-adisyon", "aura-gunluk", "mavi-kadraj-ile-ogreniyorum", "bebegimin-ilk-yili"]);
export const applicationsCopy = {
  label: "UYGULAMALARIMIZ",
  title: "Google Play’de yayınlanan uygulamalarımız.",
  description: "MK Adisyon, Aura Günlük, Mavi Kadrajla Öğreniyorum ve Bebeğimin İlk Yılı Google Play’de yayında.",
  details: "Uygulamayı İncele",
  play: "Google Play'de Gör",
  all: "Google Play’deki Tüm Uygulamalarımızı Gör",
};
