import Image from "next/image";
import { Arrow } from "./Arrow";
/** The logo. In Atlas and Kadraj it is the way back to the site and says so. */
export function Brand({ back }: { back?: string }) {
  return (
    <span className="brand">
      <span className="brand-mark">
        <Image
          src="/brand/mk-mark.webp"
          alt=""
          width={64}
          height={34}
          priority
        />
      </span>
      {back ? (
        <span className="brand-back">
          <Arrow />
          {back}
        </span>
      ) : (
        <span className="brand-wordmark">
          MK DIGITAL<span>SYSTEMS</span>
        </span>
      )}
    </span>
  );
}
