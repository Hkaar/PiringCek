"use client";
import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import {
  Counter,
  EASE,
  groupOnMount,
  revealOnView,
  rise,
} from "@/components/motion";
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
        <motion.div className="hero-copy" {...groupOnMount()}>
          <motion.h1 variants={rise}>
            Setiap porsi
            <br />
            berarti.
            <br />
            <span>
              Setiap sisa
              <br className="desktop-break" /> bercerita.
            </span>
          </motion.h1>
          <motion.p variants={rise}>
            Lihat apa yang tersisa di ompreng dan perbaiki menu berikutnya,
            supaya lebih banyak gizi benar-benar sampai ke anak. Prototipe
            simulasi, mulai dari satu foto ompreng.
          </motion.p>
          <motion.div className="hero-actions" variants={rise}>
            <Link href="/masuk/" className="btn btn-primary btn-lg">
              Coba PiringCek <ArrowUpRight size={19} />
            </Link>
            <a href="#cara-kerja" className="hero-secondary">
              <span>
                <Play size={14} fill="currentColor" />
              </span>{" "}
              Lihat cara kerja
            </a>
          </motion.div>
          <motion.div className="hero-reassurance" variants={rise}>
            <Check size={15} /> Tanpa akun <span aria-hidden>·</span> Demo
            terbuka <span aria-hidden>·</span> Untuk dapur MBG
          </motion.div>
        </motion.div>
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
        >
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
            <span className="photo-count" aria-hidden>
              01 / MBG
            </span>
          </div>
          <motion.div
            className="sample-readout"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.7 }}
          >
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
            <div className="sample-result" aria-hidden>
              <div>
                <strong>
                  <Counter value={sample.pct} />
                  <span>%</span>
                </strong>
                <span>porsi tersisa</span>
              </div>
              <div className="sample-track">
                <div style={{ width: sample.pct + "%" }} />
              </div>
              <span>{sample.gram.toLocaleString("id-ID")} g</span>
            </div>
            <p className="sr-only" aria-live="polite">
              {`${sample.name}: ${sample.pct}% porsi tersisa, ${sample.gram.toLocaleString("id-ID")} gram`}
            </p>
            <Link href="/scan/">
              Coba simulasi scan <ArrowRight size={15} />
            </Link>
          </motion.div>
        </motion.div>
      </div>
      <motion.div className="purpose-strip page-width" {...revealOnView(0, 16)}>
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
      </motion.div>
    </section>
  );
}
