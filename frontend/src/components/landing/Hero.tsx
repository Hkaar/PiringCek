"use client";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ScanLine,
  Check,
  Leaf,
  Play,
} from "lucide-react";
const samples = [
  { name: "Sayur sop", pct: 72, gram: 72 },
  { name: "Nasi putih", pct: 15, gram: 22.5 },
  { name: "Ayam goreng", pct: 10, gram: 6 },
];
export function Hero() {
  const [selected, setSelected] = useState(0);
  const sample = samples[selected];
  return (
    <section className="food-hero">
      <div className="hero-layout page-width">
        <div className="hero-copy">
          <h1>
            Setiap porsi
            <br />
            berarti.
            <br />
            <span>
              Setiap sisa
              <br className="desktop-break" /> bercerita.
            </span>
          </h1>
          <p>
            Lihat apa yang tersisa di ompreng dan perbaiki menu berikutnya,
            supaya lebih banyak gizi benar-benar sampai ke anak. Prototipe
            simulasi, mulai dari satu foto ompreng.
          </p>
          <div className="hero-actions">
            <Link href="/masuk/" className="btn btn-primary">
              Coba PiringCek <ArrowUpRight size={19} />
            </Link>
            <a href="#cara-kerja" className="hero-secondary">
              <span>
                <Play size={14} fill="currentColor" />
              </span>{" "}
              Lihat cara kerja
            </a>
          </div>
          <div className="hero-reassurance">
            <Check size={15} /> Tanpa akun <span>·</span> Demo terbuka{" "}
            <span>·</span> Untuk dapur MBG
          </div>
        </div>
        <div className="hero-visual">
          <div className="photo-heading">
            <span>
              <span className="live-dot" /> DARI DAPUR MBG
            </span>
            <Leaf size={19} />
          </div>
          <figure className="hero-photo">
            <img
              src="/images/mbg-tray.jpg"
              alt="Foto nyata ompreng MBG berisi nasi, ayam, sayur, jeruk, dan susu"
              width="800"
              height="533"
              fetchPriority="high"
            />
            <div className="scan-corners" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </div>
            <figcaption>Foto dokumentasi MBG · ANTARA</figcaption>
          </figure>
          <div className="photo-bottom">
            <ScanLine size={18} />
            <span>Satu foto untuk satu ompreng.</span>
            <span className="photo-count">01 / MBG</span>
          </div>
          <div className="sample-readout">
            <div className="readout-top">
              <span className="readout-icon">
                <ScanLine size={20} />
              </span>
              <div>
                <strong>Kenali sisa per komponen</strong>
                <small>Simulasi hasil · angka contoh</small>
              </div>
              <span className="demo-tag">DEMO</span>
            </div>
            <div
              className="sample-tabs"
              role="group"
              aria-label="Komponen makanan contoh"
            >
              {samples.map((s, i) => (
                <button
                  key={s.name}
                  aria-pressed={i === selected}
                  onClick={() => setSelected(i)}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <div className="sample-result" aria-live="polite">
              <div>
                <strong>
                  {sample.pct}
                  <span>%</span>
                </strong>
                <span>porsi tersisa</span>
              </div>
              <div className="sample-track">
                <div style={{ width: sample.pct + "%" }} />
              </div>
              <span>{sample.gram.toLocaleString("id-ID")} g</span>
            </div>
            <Link href="/scan/">
              Coba simulasi scan <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
      <div className="purpose-strip page-width">
        <p>
          Catatan kecil dari dapur.
          <br />
          <strong>Langkah besar untuk gizi anak.</strong>
        </p>
        <div>
          <ScanLine />
          <span>
            Pendataan
            <br />
            <strong>per sekat ompreng</strong>
          </span>
        </div>
        <div>
          <Leaf />
          <span>
            Evaluasi menu
            <br />
            <strong>berbasis sisa pangan</strong>
          </span>
        </div>
        <div className="sdg-label">
          <span>SDG 2</span>
          <span>SDG 12</span>
          <small>Tanpa Kelaparan · Konsumsi Bertanggung Jawab</small>
        </div>
      </div>
    </section>
  );
}
