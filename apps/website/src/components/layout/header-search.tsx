"use client";
import { type FormEvent } from "react";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { localePath } from "@/lib/i18n";

export function HeaderSearch({
  mobile = false,
  onSearch,
}: {
  mobile?: boolean;
  onSearch?: () => void;
}) {
  const router = useRouter();
  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const query = String(new FormData(form).get("q") ?? "").trim();
    router.push(
      localePath("/software") +
        (query ? "?q=" + encodeURIComponent(query) : ""),
    );
    form.reset();
    onSearch?.();
  }
  return (
    <form
      onSubmit={handleSearchSubmit}
      role="search"
      className={
        mobile
          ? "relative mb-1.5 flex items-center px-1 pt-1 md:hidden"
          : "relative hidden md:flex items-center"
      }
    >
      <Search
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 text-muted-foreground"
      />
      <input
        type="search"
        name="q"
        placeholder={mobile ? "Search video tools..." : "Search tools..."}
        aria-label="Search video tools"
        onKeyDown={
          mobile
            ? (event) => {
                if (event.key !== "Escape" && event.key !== "Tab")
                  event.stopPropagation();
              }
            : undefined
        }
        className="h-9 w-full md:w-40 xl:w-52 rounded-lg border border-border bg-subtle pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground transition-colors focus:border-brand-500 focus:bg-elevated focus:outline-none"
      />
    </form>
  );
}
