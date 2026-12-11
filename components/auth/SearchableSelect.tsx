"use client";

import {
  KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { ChevronDown, Search } from "lucide-react";
import clsx from "@/lib/clsx";
import { authInputClass } from "@/components/auth/authStyles";
import { useI18n } from "@/components/i18n/I18nProvider";

export interface SearchableOption {
  value: string;
  label: string;
  /** Judul kelompok (mis. provinsi). Ikut dicari. */
  group?: string;
}

interface SearchableSelectProps {
  id: string;
  options: readonly SearchableOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/** Huruf kecil, tanpa aksen & spasi ganda — supaya "kota  bandung" tetap cocok. */
function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Dropdown bergaya input auth dengan kolom pencarian, untuk daftar panjang
 *  (mis. ±500 kota/kabupaten). Pencarian per kata: "bandung barat" cocok ke
 *  "Kabupaten Bandung Barat"; nama provinsi juga ikut dicari. */
export default function SearchableSelect({
  id,
  options,
  value,
  onChange,
  placeholder,
  searchPlaceholder,
  disabled,
  ...aria
}: SearchableSelectProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const indexed = useMemo(
    () =>
      options.map((o) => ({
        ...o,
        haystack: normalize(`${o.label} ${o.group ?? ""}`),
      })),
    [options],
  );

  const filtered = useMemo(() => {
    const words = normalize(query).split(" ").filter(Boolean);
    if (words.length === 0) return indexed;
    return indexed.filter((o) => words.every((w) => o.haystack.includes(w)));
  }, [indexed, query]);

  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  // Saat dibuka: fokus ke pencarian & gulir ke pilihan saat ini (`active`
  // sudah di-set di openList).
  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    listRef.current
      ?.querySelector<HTMLElement>('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [open]);

  function scrollIntoView(index: number) {
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }

  function openList() {
    if (disabled) return;
    // Query dikosongkan → daftar penuh, jadi indeks pilihan = indeks di options.
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setQuery("");
    setOpen(true);
  }

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function choose(next: string) {
    if (next !== value) onChange(next);
    close();
  }

  function moveActive(next: number) {
    const clamped = Math.max(0, Math.min(filtered.length - 1, next));
    setActive(clamped);
    scrollIntoView(clamped);
  }

  function handleSearchKey(e: KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        moveActive(active + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        moveActive(active - 1);
        break;
      case "Enter":
        e.preventDefault();
        if (filtered[active]) choose(filtered[active].value);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  function handleTriggerKey(e: KeyboardEvent<HTMLButtonElement>) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleTriggerKey}
        className={clsx(
          authInputClass,
          "flex cursor-pointer items-center pr-12 text-left",
          !selected && "text-koleksi-navy-dark/30! dark:text-ink-dark/30!",
        )}
        {...aria}
      >
        <span className="truncate">
          {selected?.label ?? placeholder ?? t.form.select}
        </span>
      </button>
      <ChevronDown
        size={18}
        strokeWidth={2.25}
        aria-hidden="true"
        className={clsx(
          "pointer-events-none absolute top-1/2 right-6 -translate-y-1/2 text-koleksi-navy-dark transition-transform dark:text-ink-dark",
          open && "rotate-180",
          disabled && "opacity-50",
        )}
      />

      {open && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-lg border border-koleksi-navy-dark/15 bg-white shadow-lg dark:border-border-dark dark:bg-muted-dark">
          <div className="relative border-b border-koleksi-navy-dark/10 dark:border-border-dark">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-koleksi-navy-dark/40 dark:text-ink-dark/40"
            />
            <input
              ref={searchRef}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={
                filtered[active] ? `${listId}-${active}` : undefined
              }
              aria-label={searchPlaceholder ?? t.form.search}
              placeholder={searchPlaceholder ?? t.form.search}
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
                listRef.current?.scrollTo({ top: 0 });
              }}
              onKeyDown={handleSearchKey}
              className="h-11 w-full bg-transparent pr-4 pl-10 text-base text-koleksi-navy-dark placeholder:text-koleksi-navy-dark/30 focus:outline-none dark:text-ink-dark dark:placeholder:text-ink-dark/30"
            />
          </div>

          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            className="max-h-64 overflow-y-auto py-1"
          >
            {filtered.length === 0 && (
              <li className="px-5 py-3 text-sm text-koleksi-navy-dark/50 dark:text-ink-dark/50">
                {t.form.noOptions}
              </li>
            )}
            {filtered.map((o, i) => (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={o.value === value}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(o.value)}
                onMouseMove={() => active !== i && setActive(i)}
                className={clsx(
                  "cursor-pointer px-5 py-2 text-koleksi-navy-dark dark:text-ink-dark",
                  i === active && "bg-koleksi-navy-dark/5 dark:bg-white/10",
                  o.value === value && "font-bold",
                )}
              >
                <span className="block text-base leading-6">{o.label}</span>
                {o.group && (
                  <span className="block text-xs leading-4 text-koleksi-navy-dark/50 dark:text-ink-dark/50">
                    {o.group}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
