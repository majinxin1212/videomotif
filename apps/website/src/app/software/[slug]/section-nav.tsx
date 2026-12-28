"use client";

import { useEffect, useRef, useState } from "react";
import { frame } from "./detail-styles";
import type { RelatedContent } from "./related-content";

export function SectionNav({
  name,
  tabs,
}: {
  name: string;
  tabs: RelatedContent["sectionTabs"];
}) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState(tabs[0].href);

  useEffect(() => {
    const sections = tabs.flatMap(({ href }) => {
      const element = document.getElementById(href.slice(1));
      return element ? [{ href, element }] : [];
    });
    if (!sections.length) return;

    function update() {
      const threshold = parseFloat(getComputedStyle(sections[0].element).scrollMarginTop) + 1;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const current = atEnd
        ? sections[sections.length - 1]
        : sections.findLast(({ element }) => element.getBoundingClientRect().top <= threshold);
      setActive(current?.href ?? sections[0].href);
    }

    update();
    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    sections.forEach(({ element }) => observer.observe(element));
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [tabs]);

  useEffect(() => {
    const strip = nav.current;
    const link = strip?.querySelector('[aria-current="location"]');
    if (!strip || !link) return;
    const bounds = strip.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    if (item.left < bounds.left + 12 || item.right > bounds.right - 12) {
      strip.scrollBy({ left: item.left - bounds.left + (item.width - bounds.width) / 2 });
    }
  }, [active]);

  return (
    <div className="sticky top-[calc(4rem+1px)] z-30 border-y bg-elevated">
      <nav
        ref={nav}
        aria-label={`${name} sections`}
        className={`software-sections ${frame} flex gap-1 overflow-x-auto overscroll-x-contain py-1 motion-safe:scroll-smooth [scrollbar-width:none]`}
      >
        {tabs.map(({ href, label }) => (
          <a
            key={href}
            href={href}
            aria-current={active === href ? "location" : undefined}
            className="flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-xs font-semibold text-ink-2 transition-colors hover:bg-subtle hover:text-ink aria-[current=location]:bg-brand-50 aria-[current=location]:text-brand-700 sm:min-h-9 dark:aria-[current=location]:bg-brand-500/15 dark:aria-[current=location]:text-brand-300"
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
