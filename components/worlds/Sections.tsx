import { Link } from "@/config/navigation";
import { Arrow } from "@/components/brand/Arrow";
import { SocialIcon } from "@/components/brand/SocialIcon";
import type { WorldData } from "./data";

/** Text blocks both designs show. The copy and links live here once; each design styles them itself. */
type Props = { data: WorldData };

export function SolutionText({ data, item }: Props & { item: WorldData["solutions"]["items"][number] }) {
  return (
    <>
      <h3><Link href={item.href}>{item.name}</Link></h3>
      <p className="ws-quote">“{item.need}”</p>
      <p>{item.approach}</p>
      <p className="ws-links">
        <Link className="ws-link ws-explore" href={item.href} aria-label={`${data.solutions.explore}: ${item.name}`}>{data.solutions.explore}<Arrow /></Link>
        <Link className="ws-link ws-example" href={item.work.href}>{data.solutions.example}: {item.work.name}</Link>
      </p>
    </>
  );
}

/** Selected work, the portfolio, the published apps and the demos. */
export function WorksText({ data }: Props) {
  const { works } = data;
  return (
    <>
      <div className="ws-block">
        <p>{works.description}</p>
        <Link className="ws-link" href="/work">{works.all}<Arrow /></Link>
      </div>
      {works.portfolio && <div className="ws-block"><h3>{works.portfolio.title}</h3><p>{works.portfolio.text}</p></div>}
      {works.apps && (
        <div className="ws-block">
          <h3>{works.apps.title}</h3><p>{works.apps.text}</p>
          <a className="ws-link" href={works.apps.url} target="_blank" rel="noopener noreferrer">{works.apps.link}<Arrow diagonal /></a>
        </div>
      )}
      {works.demos && (
        <div className="ws-block">
          <h3>{works.demos.title}</h3><p>{works.demos.text}</p>
          <Link className="ws-link" href="/demos">{works.demos.link}<Arrow /></Link>
        </div>
      )}
    </>
  );
}

/** The free tools and templates, each linked to its own page. */
export function ResourceList({ data }: Props) {
  return (
    <ul className="ws-tools">
      {data.resources.items.map((item) => <li key={item.id}><Link href={item.href}>{item.name}<Arrow /></Link></li>)}
    </ul>
  );
}

export function FounderText({ data }: Props) {
  const { founder } = data;
  return (
    <>
      {founder.paragraphs.map((p) => <p key={p}>{p}</p>)}
      <p className="ws-sign"><strong>{founder.name}</strong><span>{founder.role}</span></p>
      <Link className="ws-link" href={founder.href}>{founder.proof}<Arrow /></Link>
    </>
  );
}

export function FaqList({ data }: Props) {
  return (
    <div className="ws-faq">
      {data.faq.items.map((item) => (
        <details key={item.question} name="faq">
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

/** Closing call: every request type opens the form with that type selected. */
export function CtaText({ data, button }: Props & { button: string }) {
  const { cta, contact } = data;
  return (
    <>
      <p className="ws-lead">{cta.text}</p>
      <p className="ws-small" id="ws-types">{cta.types}</p>
      <ul className="ws-types" aria-labelledby="ws-types">
        {cta.options.map(({ type, label }) => (
          <li key={type}><Link href={{ pathname: "/contact", query: { type } }}>{label}</Link></li>
        ))}
      </ul>
      <div className="ws-actions">
        <Link className={button} href="/contact">{cta.primary}<Arrow /></Link>
        <a className="ws-link" href={contact.whatsapp} target="_blank" rel="noopener noreferrer">{cta.whatsapp}<Arrow diagonal /></a>
        <a className="ws-link" href={contact.emailHref}>{contact.email}</a>
        <a className="ws-link" href={contact.phoneHref}>{contact.phone}</a>
      </div>
    </>
  );
}

/** What the site footer says on every other page. */
export function SiteInfo({ data }: Props) {
  const { footer } = data;
  return (
    <div className="ws-info">
      <nav aria-label="MK Digital Systems">
        <Link href="/free-resources">{footer.resources}</Link>
        <a href={footer.play.googlePlay} target="_blank" rel="noopener noreferrer">{footer.play.googlePlayLabel}</a>
        {footer.areas && <Link href="/service-areas">{footer.areas}</Link>}
        <Link href="/legal/privacy">{footer.privacy}</Link>
        <Link href="/legal/terms">{footer.terms}</Link>
      </nav>
      <p className="ws-social">
        {footer.social.map((link) => (
          <a key={link.platform} href={link.url} target="_blank" rel="noopener noreferrer" aria-label={link.label}><SocialIcon platform={link.platform} /></a>
        ))}
      </p>
      <p>{footer.copyright}</p>
    </div>
  );
}
