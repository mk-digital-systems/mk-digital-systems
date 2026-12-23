import Image from "next/image";
import { Link } from "@/config/navigation";
import { applicationVisuals, productPlates } from "@/content/home-visuals";
import { GOOGLE_PLAY_DEVELOPER_URL, products } from "@/content/products";
import { applicationsCopy, applicationIds, portfolioCopy } from "@/content/portfolio-copy";
import { Arrow } from "@/components/brand/Arrow";

/** All products in portfolio order: an uneven gallery (Architecture) or one joined wall (Obsidian). */
export function HomeProducts() {
  return (
    <section className="section wrap hp" aria-labelledby="portfolio-products-title">
      <div className="section-head">
        <div>
          <p className="eyebrow">{portfolioCopy.label}</p>
          <h2 id="portfolio-products-title">{portfolioCopy.title}</h2>
        </div>
        <p className="section-description">{portfolioCopy.description}</p>
      </div>
      <div className="hp-list">
        {products.map((product) => {
          const plate = productPlates[product.id];
          const shape = !plate ? "is-type" : plate.height > plate.width ? "is-tall" : "is-wide";
          return (
            <Link
              key={product.id}
              href={{ pathname: "/[area]", params: { area: product.id } }}
              className={`hp-item hp-${product.id} ${shape}`}
            >
              {plate && (
                <span className="hp-plate">
                  <Image src={plate.src} alt="" width={plate.width} height={plate.height} sizes="(max-width: 767px) 92vw, 860px" />
                </span>
              )}
              <div className="hp-copy">
                <p className="hs-meta">{product.category}</p>
                <h3>{product.name}</h3>
                <p>{product.summary}</p>
              </div>
              <Arrow />
            </Link>
          );
        })}
      </div>
      <aside className="hp-demos">
        <div>
          <p className="eyebrow">{portfolioCopy.demos.label}</p>
          <h3>{portfolioCopy.demos.title}</h3>
          <p>{portfolioCopy.demos.text}</p>
        </div>
        <Link className="button" href="/demos">
          {portfolioCopy.demos.link} <Arrow />
        </Link>
      </aside>
    </section>
  );
}

export function HomeApplications() {
  return (
    <section className="section wrap ha" aria-labelledby="applications-title">
      <div className="section-head">
        <div>
          <p className="eyebrow">{applicationsCopy.label}</p>
          <h2 id="applications-title">{applicationsCopy.title}</h2>
        </div>
        <p className="section-description">{applicationsCopy.description}</p>
      </div>
      <div className="ha-list">
        {products
          .filter((product) => applicationIds.has(product.id))
          .map((product) => {
            const visual = applicationVisuals[product.id];
            const play = product.links.find((link) => link.kind === "play");
            return (
              <article key={product.id} className="ha-app">
                <div className="ha-visual" aria-hidden="true">
                  {visual ? (
                    <>
                      <span className="ha-plate">
                        <Image src={visual.plate.src} alt="" width={visual.plate.width} height={visual.plate.height} sizes="(max-width: 767px) 60vw, 300px" />
                      </span>
                      <Image className="ha-still" src={visual.still.src} alt="" width={visual.still.width} height={visual.still.height} sizes="(max-width: 767px) 80vw, 380px" />
                    </>
                  ) : (
                    <span className="ha-plate is-type">{product.name}</span>
                  )}
                </div>
                <p className="hs-meta">
                  <span className="ds-tag">{product.status}</span>
                </p>
                <h3>{product.name}</h3>
                <p>{product.summary}</p>
                <div className="ha-links">
                  <Link href={{ pathname: "/[area]", params: { area: product.id } }}>
                    {applicationsCopy.details} <Arrow />
                  </Link>
                  {play && (
                    <a href={play.url} target="_blank" rel="noopener noreferrer">
                      {applicationsCopy.play} <Arrow diagonal />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
      </div>
      <a className="button ha-all" href={GOOGLE_PLAY_DEVELOPER_URL} target="_blank" rel="noopener noreferrer">
        {applicationsCopy.all} <Arrow diagonal />
      </a>
    </section>
  );
}
