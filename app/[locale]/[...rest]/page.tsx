import { notFound } from "next/navigation";
/** Any deeper unknown address: the site's own 404 page (app/[locale]/not-found.tsx). */
export default function UnknownPage() {
  notFound();
}
