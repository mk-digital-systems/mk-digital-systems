import { validLocale, worldMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  return worldMetadata(validLocale((await params).locale), "architecture");
}
/** The picture itself comes from the shared layout; it reads the address. */
export default function AtlasPage() {
  return null;
}
