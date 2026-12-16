import { SEDEKAH_ITEMS } from "../lib/sedekah";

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

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m9 5 7 7-7 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Sedekah({ onBack }: { onBack: () => void }) {
  return (
    <section className="page sedekah-page" aria-label="Bersedekah">
      <button
        type="button"
        className="panduan-back-float glass"
        onClick={onBack}
        aria-label="Kembali ke Beranda"
      >
        <BackIcon />
      </button>
      <div className="subpage-head panduan-head">
        <h1 className="page-title salat-title">Bersedekah</h1>
      </div>

      <div className="sedekah-list">
        {SEDEKAH_ITEMS.map((item) =>
          item.url ? (
            <a
              key={item.id}
              className="sedekah-card"
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Bersedekah lewat ${item.name}`}
            >
              <span className="sedekah-logo" aria-hidden="true">
                <img src={item.logo} alt="" />
              </span>
              <span className="sedekah-name">{item.name}</span>
              <span className="sedekah-chevron" aria-hidden="true">
                <ChevronIcon />
              </span>
            </a>
          ) : (
            <div
              key={item.id}
              className="sedekah-card sedekah-card-soon"
              aria-label={`${item.name}, segera`}
            >
              <span className="sedekah-logo" aria-hidden="true">
                <img src={item.logo} alt="" />
              </span>
              <span className="sedekah-name">
                {item.name}
                <span className="sedekah-soon">Segera</span>
              </span>
            </div>
          ),
        )}
      </div>
    </section>
  );
}
