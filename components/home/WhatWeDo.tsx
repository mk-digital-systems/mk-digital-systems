"use client";
import Image from "next/image";
import { useState } from "react";
import { Link } from "@/config/navigation";
import type { ComponentProps } from "react";

export type Service = { id: string; name: string; need: string; approach: string; link: string; href: ComponentProps<typeof Link>["href"]; image: { src: string; look: "" | "is-screen" | "is-phone" } };

/** Four services on one stage. The customer's sentence leads, our answer and a real screen follow. */
export function WhatWeDo({ items, label }: { items: Service[]; label: string }) {
  const [at, setAt] = useState(0);
  return (
    <div className="hm-stage-wrap">
      <div className="hm-stage">
        <div className="hm-say" aria-live="polite">
          {items.map((s, i) => (
            <div key={s.id} hidden={i !== at}>
              <h3>“{s.need}”</h3>
              <p>{s.approach}</p>
              <Link className="hm-link" href={s.href}>{s.link}</Link>
            </div>
          ))}
        </div>
        <div className="hm-pics" aria-hidden="true">
          {items.map((s, i) => (
            <span key={s.id} className={`${s.image.look} ${i === at ? "is-on" : ""}`}>
              <Image src={s.image.src} alt="" fill sizes={s.image.look === "is-phone" ? "300px" : "(max-width: 820px) 100vw, 56vw"} />
            </span>
          ))}
        </div>
      </div>
      <div className="hm-keys" role="group" aria-label={label}>
        {items.map((s, i) => <button key={s.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{s.name}</button>)}
      </div>
    </div>
  );
}
