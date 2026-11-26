"use client";
import Link from "next/link";
import { useState } from "react";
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
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="page-width header-inner">
        <Link href="/" aria-label="PiringCek, beranda">
          <Logo />
        </Link>
        <nav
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
          <button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Tutup navigasi" : "Buka navigasi"}
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Problem() {
  return (
    <section id="masalah" className="story-section page-width">
      <div className="story-photo">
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
      </div>
      <div className="story-copy">
        <h2>
          Menu sudah bergizi.
          <br />
          <span>Apakah sudah disukai?</span>
        </h2>
        <p>
          Ompreng yang kembali menyimpan jawaban. Sayur yang belum disentuh,
          nasi yang tersisa, atau lauk yang selalu habis.
        </p>
        <p>
          PiringCek membantu petugas mencatat pola itu, agar ahli gizi dapat
          mengevaluasi menu dengan data yang lebih jelas.
        </p>
        <div className="story-point">
          <span>
            <Check size={18} />
          </span>
          <div>
            <h3>Dari sisa menjadi masukan</h3>
            <p>
              Lihat komponen yang paling banyak tersisa dan hubungkan dengan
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
              Hasil scan terkumpul dalam riwayat dan rekap per kategori pangan.
            </p>
          </div>
        </div>
        <Link href="/dasbor/" className="text-link">
          Jelajahi dasbor demo <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
export function HowItWorks() {
  return (
    <section id="cara-kerja" className="workflow-section">
      <div className="page-width">
        <div className="section-heading">
          <h2>
            Dari satu foto,
            <br />
            jadi langkah berikutnya.
          </h2>
          <p>
            Alur sederhana untuk kesibukan di dapur.
            <br />
            Foto, periksa, lalu simpan.
          </p>
        </div>
        <ol className="workflow-grid">
          <li>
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
              Gunakan kamera perangkat atau unggah foto. Pilih sekolah dan
              pastikan seluruh ompreng terlihat.
            </p>
          </li>
          <li>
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
                    <b style={{ width: pct + "%" }} />
                  </i>
                </div>
              ))}
            </div>
            <div className="step-title">
              <span>02</span>
              <h3>Periksa setiap sekat</h3>
            </div>
            <p>
              Tinjau estimasi sisa, gram, dan gizi. Koreksi angka bila
              diperlukan sebelum menyimpan.
            </p>
          </li>
          <li>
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
              Pantau tren sisa dan menu yang perlu dievaluasi. Unduh rekap untuk
              kebutuhan pencatatan dapur.
            </p>
          </li>
        </ol>
        <p className="workflow-note">
          Preview ini menggunakan simulasi analisis dan data contoh. Hasilnya
          bukan pengukuran AI atas foto.
        </p>
      </div>
    </section>
  );
}
export function Regulation() {
  return (
    <section id="regulasi" className="regulation-section page-width">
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
          daya terima siswa—mengikuti kebutuhan pencatatan Pasal 6 pada PRD
          PiringCek.
        </p>
        <small>Rekap data pendukung, bukan format laporan resmi BGN.</small>
      </div>
      <Link className="btn btn-outline" href="/rekap/">
        Lihat contoh rekap <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
export function Users() {
  return (
    <section id="pengguna" className="users-section page-width">
      <div className="section-heading">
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
      </div>
      <div className="user-rows">
        {[
          {
            Icon: Smartphone,
            title: "Petugas pencatat",
            desc: "Foto dan catat ompreng yang kembali. Bisa dilakukan langsung dari HP.",
            link: "/scan/",
            label: "Coba scan",
          },
          {
            Icon: Laptop,
            title: "Ahli gizi & kepala SPPG",
            desc: "Tinjau tren, evaluasi menu, dan siapkan rekap sisa pangan.",
            link: "/insight/",
            label: "Lihat insight",
          },
          {
            Icon: QrCode,
            title: "Siswa & pendamping",
            desc: "Ceritakan rasa makanan melalui formulir daya terima yang sederhana.",
            link: "/daya-terima/",
            label: "Buka formulir",
          },
        ].map(({ Icon, title, desc, link, label }) => (
          <div key={title}>
            <Icon size={25} />
            <h3>{title}</h3>
            <p>{desc}</p>
            <Link href={link}>
              {label}
              <ArrowUpRight size={18} />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
export function ClosingCta() {
  return (
    <section className="closing-section page-width">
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
        <Link href="/masuk/" className="btn">
          Mulai demo sekarang <ArrowUpRight size={20} />
        </Link>
      </div>
      <img
        src="/images/vegetables.jpg"
        alt="Sajian sayuran segar berwarna-warni"
        width="1000"
        height="1000"
        loading="lazy"
      />
    </section>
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
    <footer className="site-footer">
      <div className="page-width">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" aria-label="PiringCek, beranda">
              <Logo />
            </Link>
            <p>Setiap porsi berarti. Setiap sisa bercerita.</p>
            <Link href="/masuk/" className="footer-cta">
              Coba demo <ArrowUpRight size={16} />
            </Link>
          </div>
          {FOOTER_NAV.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map(([href, label, external]) => (
                  <li key={href}>
                    {external ? (
                      <a href={href} target="_blank" rel="noreferrer">
                        {label} <ArrowUpRight size={13} />
                      </a>
                    ) : (
                      <Link href={href}>{label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="footer-bottom">
          <span>© 2026 Tim PiringCek · Universitas Primakara · SEVENT X 2026</span>
          <span>Preview UI dengan data contoh</span>
        </div>
      </div>
    </footer>
  );
}
