import { useEffect, useState } from "react";
import {
  PANDUAN_CATEGORIES,
  filterPanduan,
  type PanduanGuide,
  type PanduanReading,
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

function ReadingBlock({ reading }: { reading: PanduanReading }) {
  return (
    <div className="panduan-reading">
      <h3 className="panduan-reading-title">{reading.title}</h3>
      {reading.arabic ? (
        <p className="panduan-arabic" dir="rtl" lang="ar">
          {reading.arabic}
        </p>
      ) : null}
      {reading.latin ? <p className="panduan-latin">{reading.latin}</p> : null}
      {reading.meaning ? (
        <p className="panduan-meaning">{reading.meaning}</p>
      ) : null}
      {reading.note ? <p className="panduan-note">{reading.note}</p> : null}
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

  // Pindah dari daftar ke isi dan sebaliknya mulai dari atas.
  useEffect(() => {
    document.querySelector(".content")?.scrollTo({ top: 0 });
  }, [selected]);

  if (selected) {
    return (
      <section className="page panduan-page" aria-label={selected.title}>
        <div className="subpage-head">
          <button
            type="button"
            className="subpage-back"
            onClick={() => onSelect(null)}
            aria-label="Kembali ke daftar Panduan Shalat"
          >
            ‹
          </button>
          <h1 className="page-title salat-title">{selected.title}</h1>
        </div>

        <div className="panduan-meta">
          <span className="panduan-chip">{selected.rakaat}</span>
          <span className="panduan-chip">{selected.waktu}</span>
        </div>

        {selected.niat ? (
          <div className="card panduan-card">
            <ReadingBlock reading={selected.niat} />
            <p className="panduan-note">
              Niat tempatnya di hati. Lafal ini untuk membantu
              menghadirkannya.
            </p>
          </div>
        ) : null}

        <div className="card panduan-card">
          <h2 className="card-title">Tata cara</h2>
          <ol className="panduan-steps">
            {selected.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>

        {selected.readings && selected.readings.length > 0 ? (
          <div className="card panduan-card">
            <h2 className="card-title">Bacaan</h2>
            {selected.readings.map((reading) => (
              <ReadingBlock key={reading.title} reading={reading} />
            ))}
          </div>
        ) : null}

        <div className="card panduan-card">
          <h2 className="card-title">Penutup</h2>
          <p className="card-text">{selected.closing}</p>
          <p className="panduan-sources">
            Sumber: {selected.sources.join(" ")}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="page panduan-page" aria-label="Panduan Shalat">
      <div className="subpage-head">
        <button
          type="button"
          className="subpage-back"
          onClick={onBack}
          aria-label="Kembali ke Beranda"
        >
          ‹
        </button>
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
                    onClick={() => onSelect(guide)}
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
