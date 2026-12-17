import { useLayoutEffect, useRef, useState } from "react";
import {
  PANDUAN_CATEGORIES,
  PANDUAN_GUIDES,
  type PanduanGuide,
  type PanduanReading,
  type PanduanSection,
} from "../lib/panduan";
import { localizePanduan, panduanText } from "../lib/panduan-en";
import type { Language } from "../lib/i18n";

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle
        cx="11"
        cy="11"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="m16.5 16.5 4.5 4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M15 5l-7 7 7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ReadingBlock({
  reading,
  hideTitle = false,
  number,
}: {
  reading: PanduanReading;
  hideTitle?: boolean;
  number?: number;
}) {
  return (
    <div className="panduan-reading">
      {hideTitle ? null : number ? (
        <h3 className="panduan-reading-title panduan-reading-numbered">
          <span className="panduan-number">{number}</span>
          {reading.title}
        </h3>
      ) : (
        <h3 className="panduan-reading-title">{reading.title}</h3>
      )}
      {reading.arabic ? (
        <p className="panduan-arabic" dir="rtl" lang="ar">
          {reading.arabic}
        </p>
      ) : null}
      {reading.latin ? <p className="panduan-latin">{reading.latin}</p> : null}
      {reading.meaning ? (
        <p className="panduan-meaning">{reading.meaning}</p>
      ) : null}
    </div>
  );
}

function SectionBlock({ section }: { section: PanduanSection }) {
  return (
    <div className="panduan-section">
      <h2 className="panduan-section-title">{section.title}</h2>
      {section.steps ? (
        <ol className="panduan-numbered">
          {section.steps.map((step, index) => (
            <li key={step.title}>
              <span className="panduan-number">{index + 1}</span>
              <span className="panduan-step-body">
                <strong>{step.title}</strong>
                {step.detail ? <span>{step.detail}</span> : null}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
      {section.bullets ? (
        <ul className="panduan-bullets">
          {section.bullets.map((bullet) => (
            <li key={bullet.title + (bullet.detail ?? "")}>
              <span className="panduan-step-body">
                <strong>{bullet.title}</strong>
                {bullet.detail ? <span>{bullet.detail}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {section.readings?.map((reading, index) => (
        <ReadingBlock
          key={reading.title}
          reading={reading}
          hideTitle={reading.title === section.title}
          number={section.numberedReadings ? index + 1 : undefined}
        />
      ))}
    </div>
  );
}

export default function Panduan({
  selected,
  onSelect,
  onBack,
  language,
}: {
  selected: PanduanGuide | null;
  onSelect: (guide: PanduanGuide | null) => void;
  onBack: () => void;
  language: Language;
}) {
  const [query, setQuery] = useState("");
  const en = language === "en";
  const q = query.trim().toLowerCase();
  const hasil = PANDUAN_GUIDES.filter((guide) => {
    if (!q) return true;
    const shown = localizePanduan(guide, language);
    return (
      guide.title.toLowerCase().includes(q) ||
      guide.category.toLowerCase().includes(q) ||
      shown.title.toLowerCase().includes(q) ||
      shown.category.toLowerCase().includes(q)
    );
  });
  const shownSelected = selected ? localizePanduan(selected, language) : null;
  // Posisi scroll daftar disimpan pas kotak diketuk, dipulihkan
  // pas kembali dari isi, jadi tidak balik ke paling atas.
  const listScrollRef = useRef(0);

  useLayoutEffect(() => {
    const content = document.querySelector(".content");
    if (!content) return;
    content.scrollTo({ top: selected ? 0 : listScrollRef.current });
  }, [selected]);

  if (selected && shownSelected) {
    return (
      <section className="page panduan-page" aria-label={shownSelected.title}>
        <div className="subpage-head panduan-head">
          <button
            type="button"
            className="panduan-back glass"
            onClick={() => onSelect(null)}
            aria-label={en ? "Back to Prayer Guide list" : "Kembali ke daftar Panduan Shalat"}
          >
            <BackIcon />
          </button>
          <h1 className="page-title salat-title">{shownSelected.title}</h1>
        </div>

        {shownSelected.sections.map((section) => (
          <SectionBlock key={section.title} section={section} />
        ))}

      </section>
    );
  }

  return (
    <section className="page panduan-page" aria-label={en ? "Prayer Guide" : "Panduan Shalat"}>
      <div className="subpage-head panduan-head">
        <button
          type="button"
          className="panduan-back glass"
          onClick={onBack}
          aria-label={en ? "Back to Home" : "Kembali ke Beranda"}
        >
          <BackIcon />
        </button>
        <h1 className="page-title salat-title">{en ? "Prayer Guide" : "Panduan Shalat"}</h1>
      </div>

      <label className="panduan-search">
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={en ? "Search guides..." : "Cari panduan..."}
          aria-label={en ? "Search guides" : "Cari panduan"}
        />
      </label>

      {hasil.length === 0 ? (
        <p className="card-text panduan-empty">
          {en ? "No guide matches that word." : "Tidak ada panduan dengan kata itu."}
        </p>
      ) : (
        PANDUAN_CATEGORIES.map((category) => {
          const items = hasil.filter((guide) => guide.category === category);
          if (items.length === 0) return null;
          return (
            <div key={category} className="panduan-category">
              <h2 className="panduan-category-title">{panduanText(category, language)}</h2>
              <div className="panduan-grid">
                {items.map((guide, index) => (
                  <button
                    key={guide.id}
                    type="button"
                    className={`panduan-tile panduan-tone-${index % 5}`}
                    onClick={() => {
                      listScrollRef.current =
                        document.querySelector(".content")?.scrollTop ?? 0;
                      onSelect(guide);
                    }}
                  >
                    {panduanText(guide.title, language)}
                  </button>
                ))}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}
