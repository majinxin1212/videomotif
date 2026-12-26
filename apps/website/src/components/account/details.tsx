import type { ReactNode } from "react";
import { panel } from "./frame";

export const infoGrid =
  "mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 sm:gap-x-6 max-sm:[&>div]:flex max-sm:[&>div]:flex-wrap max-sm:[&>div]:items-baseline max-sm:[&>div]:justify-between max-sm:[&>div]:gap-x-3 max-sm:[&>div]:gap-y-1 [&_dt]:text-[13px] [&_dt]:text-ink-2 [&_dd]:min-w-0 [&_dd]:max-w-full sm:[&_dd]:mt-1 [&_dd]:font-medium [&_dd]:leading-5";
export const detailLink =
  "inline-flex min-h-10 items-center gap-1.5 font-medium text-link hover:underline print:hidden";

export function AccountDetails({
  product,
  description,
  link,
  summary,
  children,
}: {
  product: ReactNode;
  description: ReactNode;
  link?: ReactNode;
  summary: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.8fr)_minmax(360px,1fr)] lg:grid-rows-[max-content_1fr] lg:gap-x-6 lg:gap-y-0">
      <section
        className={
          panel +
          " min-w-0 p-5 sm:p-6 lg:rounded-b-none lg:border-b-0 lg:shadow-none"
        }
      >
        {product}
        {(description || link) && (
          <div
            className={
              description
                ? "mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 border-t pt-4 text-sm leading-6"
                : "mt-3 print:hidden"
            }
          >
            {description && (
              <p className="min-w-0 flex-1 basis-72 text-ink-2 [overflow-wrap:anywhere]">
                {description}
              </p>
            )}
            {link}
          </div>
        )}
      </section>
      <section
        className={
          panel +
          " min-w-0 p-5 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        }
      >
        {summary}
      </section>
      <section
        className={
          panel + " min-w-0 p-5 sm:p-6 lg:rounded-t-none lg:bg-page/60"
        }
      >
        {children}
      </section>
    </div>
  );
}
