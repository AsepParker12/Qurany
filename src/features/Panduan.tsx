import { useLayoutEffect, useRef, useState } from "react";
import {
  PANDUAN_CATEGORIES,
  filterPanduan,
  type PanduanGuide,
  type PanduanReading,
  type PanduanSection,
} from "../lib/panduan";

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
}: {
  selected: PanduanGuide | null;
  onSelect: (guide: PanduanGuide | null) => void;
  onBack: () => void;
}) {
  const [query, setQuery] = useState("");
  const hasil = filterPanduan(query);
  // Posisi scroll daftar disimpan pas kotak diketuk, dipulihkan
  // pas kembali dari isi, jadi tidak balik ke paling atas.
  const listScrollRef = useRef(0);

  useLayoutEffect(() => {
    const content = document.querySelector(".content");
    if (!content) return;
    content.scrollTo({ top: selected ? 0 : listScrollRef.current });
  }, [selected]);

  if (selected) {
    return (
      <section className="page panduan-page" aria-label={selected.title}>
        <button
          type="button"
          className="panduan-back-float glass"
          onClick={() => onSelect(null)}
          aria-label="Kembali ke daftar Panduan Shalat"
        >
          <BackIcon />
        </button>
        <div className="subpage-head panduan-head">
          <h1 className="page-title salat-title">{selected.title}</h1>
        </div>

        {selected.sections.map((section) => (
          <SectionBlock key={section.title} section={section} />
        ))}

        <p className="panduan-source">Sumber: {selected.source}</p>
      </section>
    );
  }

  return (
    <section className="page panduan-page" aria-label="Panduan Shalat">
      <button
        type="button"
        className="panduan-back-float glass"
        onClick={onBack}
        aria-label="Kembali ke Beranda"
      >
        <BackIcon />
      </button>
      <div className="subpage-head panduan-head">
        <h1 className="page-title salat-title">Panduan Shalat</h1>
      </div>

      <label className="panduan-search">
        <SearchIcon />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari panduan..."
          aria-label="Cari panduan"
        />
      </label>

      {hasil.length === 0 ? (
        <p className="card-text panduan-empty">
          Tidak ada panduan dengan kata itu.
        </p>
      ) : (
        PANDUAN_CATEGORIES.map((category) => {
          const items = hasil.filter((guide) => guide.category === category);
          if (items.length === 0) return null;
          return (
            <div key={category} className="panduan-category">
              <h2 className="panduan-category-title">{category}</h2>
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
                    {guide.title}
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
