"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Camera,
  Check,
  FileSpreadsheet,
  Leaf,
  Menu,
  X,
  ScanLine,
  Smartphone,
  Laptop,
  QrCode,
} from "lucide-react";
import { Logo, ThemeToggle } from "@/components/ui";
import { motion, useReducedMotion } from "motion/react";
import {
  EASE,
  groupOnView,
  revealOnView,
  rise,
  slideOnView,
} from "@/components/motion";
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <header className="site-header">
      <div className="page-width header-inner">
        <Link href="/" aria-label="PiringCek, beranda">
          <Logo />
        </Link>
        <button
          ref={btnRef}
          type="button"
          className="mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Tutup navigasi" : "Buka navigasi"}
          aria-expanded={open}
          aria-controls="landing-nav"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav
          id="landing-nav"
          aria-label="Navigasi halaman"
          className={open ? "landing-nav is-open" : "landing-nav"}
        >
          {[
            ["#masalah", "Tentang PiringCek"],
            ["#cara-kerja", "Cara kerja"],
            ["#pengguna", "Untuk siapa"],
          ].map(([href, label]) => (
            <a href={href} key={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <Link href="/masuk/" className="btn btn-primary">
            Coba demo <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </header>
  );
}
export function Problem() {
  return (
    <section id="masalah" className="story-section page-width">
      <motion.div className="story-photo" {...slideOnView(-32)}>
        <img
          src="/images/fresh-food.jpg"
          alt="Aneka sayuran segar dalam sajian makanan"
          width="1000"
          height="1250"
          loading="lazy"
        />
        <span>
          <Leaf size={18} /> Makanan baik layak dihabiskan.
        </span>
      </motion.div>
      <motion.div className="story-copy" {...slideOnView(32, 0.1)}>
        <h2>
          Menu sudah bergizi.
          <br />
          <span>Apakah sudah disukai?</span>
        </h2>
        <p>
          Ompreng yang kembali membawa jawaban. Sayur yang belum disentuh,
          nasi yang tersisa, lauk yang selalu habis.
        </p>
        <p>
          PiringCek membantu petugas mencatat pola itu, sehingga ahli gizi bisa
          menilai menu berdasarkan data, bukan perkiraan.
        </p>
        <div className="story-point">
          <span>
            <Check size={18} />
          </span>
          <div>
            <h3>Dari sisa menjadi masukan</h3>
            <p>
              Lihat komponen yang paling banyak tersisa, lalu cocokkan dengan
              daya terima siswa.
            </p>
          </div>
        </div>
        <div className="story-point">
          <span>
            <Check size={18} />
          </span>
          <div>
            <h3>Catat sekali, baca bersama</h3>
            <p>
              Hasil scan masuk ke riwayat dan rekap per kategori pangan.
            </p>
          </div>
        </div>
        <Link href="/dasbor/" className="text-link">
          Jelajahi dasbor demo <ArrowRight size={18} />
        </Link>
      </motion.div>
    </section>
  );
}
export function HowItWorks() {
  const reduce = useReducedMotion();
  return (
    <section id="cara-kerja" className="workflow-section">
      <div className="page-width">
        <motion.div className="section-heading" {...revealOnView()}>
          <h2>
            Tiga langkah,
            <br />
            dari ompreng ke rekap.
          </h2>
          <p>
            Alur sederhana untuk kesibukan di dapur.
            <br />
            Foto, periksa, lalu simpan.
          </p>
        </motion.div>
        <motion.ol className="workflow-grid" {...groupOnView(0.15)}>
          <motion.li variants={rise}>
            <div className="workflow-preview camera-preview">
              <img
                src="/images/mbg-tray.jpg"
                alt="Contoh posisi foto ompreng dari atas"
                loading="lazy"
                width="800"
                height="533"
              />
              <Camera size={30} />
            </div>
            <div className="step-title">
              <span>01</span>
              <h3>Foto ompreng</h3>
            </div>
            <p>
              Pakai kamera HP atau unggah foto. Pilih sekolah, lalu pastikan
              seluruh ompreng masuk bingkai.
            </p>
          </motion.li>
          <motion.li variants={rise}>
            <div className="workflow-preview breakdown-preview">
              <div>
                <ScanLine size={18} /> Contoh pembacaan sisa
              </div>
              {[
                ["Nasi putih", 15],
                ["Ayam goreng", 10],
                ["Sayur sop", 72],
              ].map(([name, pct]) => (
                <div className="mini-bar" key={name}>
                  <span>{name}</span>
                  <strong>{pct}%</strong>
                  <i>
                    {reduce ? (
                      <b style={{ width: pct + "%" }} />
                    ) : (
                      <motion.b
                        initial={{ width: 0 }}
                        whileInView={{ width: pct + "%" }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.9, ease: EASE, delay: 0.4 }}
                      />
                    )}
                  </i>
                </div>
              ))}
            </div>
            <div className="step-title">
              <span>02</span>
              <h3>Periksa setiap sekat</h3>
            </div>
            <p>
              Cek estimasi sisa, gram, dan gizi. Kalau ada yang meleset,
              koreksi dulu sebelum disimpan.
            </p>
          </motion.li>
          <motion.li variants={rise}>
            <div className="workflow-preview recap-preview">
              <div>
                <FileSpreadsheet size={19} /> Rekap sisa pangan{" "}
                <span>Contoh</span>
              </div>
              <div className="recap-row">
                <span>Kategori</span>
                <span>Berat sisa</span>
              </div>
              {[
                ["Sayur", "2,61 kg"],
                ["Makanan pokok", "1,02 kg"],
                ["Lauk nabati", "0,51 kg"],
              ].map(([n, w]) => (
                <div className="recap-row" key={n}>
                  <strong>{n}</strong>
                  <strong>{w}</strong>
                </div>
              ))}
              <div className="recap-ready">
                <Check size={14} /> Siap diunduh sebagai CSV
              </div>
            </div>
            <div className="step-title">
              <span>03</span>
              <h3>Baca pola, unduh rekap</h3>
            </div>
            <p>
              Pantau tren sisa dan menu yang perlu dievaluasi, lalu unduh
              rekapnya untuk pencatatan dapur.
            </p>
          </motion.li>
        </motion.ol>
        <motion.p className="workflow-note" {...revealOnView(0.1, 12)}>
          Pratinjau ini memakai simulasi analisis dan data contoh. Hasilnya
          bukan pengukuran AI atas foto.
        </motion.p>
      </div>
    </section>
  );
}
export function Regulation() {
  return (
    <motion.section
      id="regulasi"
      className="regulation-section page-width"
      {...revealOnView()}
    >
      <div className="regulation-symbol">
        <FileSpreadsheet size={36} />
      </div>
      <div>
        <h2>
          Pencatatan lebih rapi.
          <br />
          Evaluasi lebih terarah.
        </h2>
        <p>
          Rekap mengelompokkan berat sisa dalam kilogram, keterangan menu, dan
          daya terima siswa, mengikuti kebutuhan pendataan Pasal 6 Peraturan
          BGN No. 1/2026.
        </p>
        <small>Rekap data pendukung, bukan format laporan resmi BGN.</small>
      </div>
      <Link className="btn btn-outline" href="/rekap/">
        Lihat contoh rekap <ArrowUpRight size={18} />
      </Link>
    </motion.section>
  );
}
export function Users() {
  return (
    <section id="pengguna" className="users-section page-width">
      <motion.div className="section-heading" {...revealOnView()}>
        <h2>
          Satu tujuan.
          <br />
          Dikerjakan bersama.
        </h2>
        <p>
          Dari meja makan anak
          <br />
          hingga keputusan menu di dapur.
        </p>
      </motion.div>
      <motion.div className="user-rows" {...groupOnView(0.12)}>
        {[
          {
            Icon: Smartphone,
            title: "Petugas pencatat",
            desc: "Foto dan catat ompreng yang kembali, langsung dari HP.",
            link: "/scan/",
            label: "Coba scan",
          },
          {
            Icon: Laptop,
            title: "Ahli gizi dan kepala SPPG",
            desc: "Tinjau tren, evaluasi menu, dan siapkan rekap sisa pangan.",
            link: "/insight/",
            label: "Lihat analisis",
          },
          {
            Icon: QrCode,
            title: "Siswa & pendamping",
            desc: "Beri tahu rasa makan siang hari ini lewat formulir singkat.",
            link: "/daya-terima/",
            label: "Buka formulir",
          },
        ].map(({ Icon, title, desc, link, label }) => (
          <motion.div key={title} variants={rise}>
            <Icon size={25} />
            <h3>{title}</h3>
            <p>{desc}</p>
            <Link href={link}>
              {label}
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
export function ClosingCta() {
  return (
    <motion.section
      className="closing-section on-forest page-width"
      {...revealOnView()}
    >
      <div>
        <Leaf size={30} />
        <h2>
          Porsi berikutnya,
          <br />
          bisa lebih berarti.
        </h2>
        <p>
          Mulai kenali sisa pangan di dapur Anda.
          <br />
          Jelajahi alur PiringCek tanpa membuat akun.
        </p>
        <Link href="/masuk/" className="btn btn-lg">
          Mulai demo sekarang <ArrowUpRight size={20} />
        </Link>
      </div>
      <img
        src="/images/vegetables.jpg"
        alt=""
        width="1000"
        height="1000"
        loading="lazy"
      />
    </motion.section>
  );
}
const FOOTER_NAV: { title: string; links: [string, string, boolean?][] }[] = [
  {
    title: "PiringCek",
    links: [
      ["/#masalah", "Tentang PiringCek"],
      ["/#cara-kerja", "Cara kerja"],
      ["/#regulasi", "Regulasi"],
      ["/#pengguna", "Untuk siapa"],
    ],
  },
  {
    title: "Mulai",
    links: [
      ["/masuk/", "Coba demo"],
      ["/daya-terima/", "Formulir daya terima"],
    ],
  },
  {
    title: "Kredit",
    links: [
      [
        "https://en.antaranews.com/news/332509/tracing-indonesian-govts-commitment-to-free-nutritious-meals",
        "Foto MBG: ANTARA",
        true,
      ],
      ["https://unsplash.com", "Foto makanan: Unsplash", true],
    ],
  },
];
export function SiteFooter() {
  return (
    <footer className="site-footer on-forest">
      <div className="page-width">
        <motion.div className="footer-top" {...groupOnView(0.1)}>
          <motion.div className="footer-brand" variants={rise}>
            <Link href="/" aria-label="PiringCek, beranda">
              <Logo />
            </Link>
            <p>Setiap porsi berarti. Setiap sisa bercerita.</p>
            <Link href="/masuk/" className="footer-cta">
              Coba demo <ArrowUpRight size={16} />
            </Link>
          </motion.div>
          {FOOTER_NAV.map((group, i) => (
            <motion.nav
              key={group.title}
              aria-labelledby={`foot-${i}`}
              variants={rise}
            >
              <h2 id={`foot-${i}`}>{group.title}</h2>
              <ul>
                {group.links.map(([href, label, external]) => (
                  <li key={href}>
                    {external ? (
                      <a href={href} target="_blank" rel="noreferrer">
                        {label} <ArrowUpRight size={13} />
                        <span className="sr-only"> (membuka tab baru)</span>
                      </a>
                    ) : (
                      <Link href={href}>{label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </motion.nav>
          ))}
        </motion.div>
        <div className="footer-bottom">
          <span>© 2026 Tim PiringCek · Universitas Primakara · SEVENT X 2026</span>
          <span>Pratinjau antarmuka dengan data contoh</span>
        </div>
      </div>
    </footer>
  );
}
