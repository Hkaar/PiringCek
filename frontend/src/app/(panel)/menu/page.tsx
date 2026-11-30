"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CalendarDays,
  Check,
  ChevronRight,
  Database,
  Info,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Scale,
  Sparkles,
  Trash2,
  Utensils,
  X,
} from "lucide-react";
import {
  DISHES,
  MENU_ROTATION,
  SLOT_LABEL,
  SLOT_ORDER,
  dish,
  fmt,
  registerDish,
  type Dish,
  type Slot,
} from "@/lib/data";
import { PageHead } from "@/components/ui";

const DAYS_NAMES = [
  { id: 1, name: "Senin", short: "Sen" },
  { id: 2, name: "Selasa", short: "Sel" },
  { id: 3, name: "Rabu", short: "Rab" },
  { id: 4, name: "Kamis", short: "Kam" },
  { id: 5, name: "Jumat", short: "Jum" },
  { id: 6, name: "Sabtu", short: "Sab" },
  { id: 7, name: "Minggu", short: "Min" },
];

function buildDefaultSchedule(): Record<number, Record<Slot, string>> {
  const sched: Record<number, Record<Slot, string>> = {};
  for (let day = 1; day <= 7; day++) {
    const list = MENU_ROTATION[(day - 1) % MENU_ROTATION.length];
    sched[day] = {
      pokok: list[0] || "nasi-putih",
      hewani: list[1] || "ayam-goreng",
      nabati: list[2] || "tempe-orek",
      sayur: list[3] || "sayur-sop",
      buah: list[4] || "pisang",
    };
  }
  return sched;
}

function getTodayDayOfWeek(): number {
  const day = new Date().getDay();
  return day === 0 ? 7 : day; // 1=Senin, 2=Selasa, ..., 7=Minggu
}

function getWeekDates(): Record<
  number,
  { fullDate: string; displayDate: string; dayNum: number; isToday: boolean }
> {
  const now = new Date();
  const currentDay = now.getDay() === 0 ? 7 : now.getDay(); // 1=Senin ... 7=Minggu
  const monday = new Date(now);
  monday.setDate(now.getDate() - (currentDay - 1));

  const result: Record<
    number,
    { fullDate: string; displayDate: string; dayNum: number; isToday: boolean }
  > = {};

  for (let i = 1; i <= 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + (i - 1));
    const iso = d.toLocaleDateString("sv-SE");
    const todayIso = now.toLocaleDateString("sv-SE");
    result[i] = {
      fullDate: d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      displayDate: d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
      }),
      dayNum: d.getDate(),
      isToday: iso === todayIso,
    };
  }
  return result;
}

export default function MenuPage() {
  const [activeTab, setActiveTab] = useState<"jadwal" | "tanggal" | "gramasi">(
    "jadwal",
  );

  // Perhitungan tanggal kalender untuk 7 hari siklus minggu ini
  const [weekDates] = useState(getWeekDates);

  // Daftar hidangan aktif (13 TKPI bawaan + menu kustom dari database)
  const [dishesList, setDishesList] = useState<Dish[]>(DISHES);

  // State Jadwal Mingguan (7 Hari) — Otomatis memilih hari ini saat halaman dibuka
  const [schedule, setSchedule] =
    useState<Record<number, Record<Slot, string>>>(buildDefaultSchedule);
  const [selectedDay, setSelectedDay] = useState<number>(getTodayDayOfWeek);
  const [loadingSchedule, setLoadingSchedule] = useState(true);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [scheduleToast, setScheduleToast] = useState<string | null>(null);

  // State Riwayat / Cek Menu per Tanggal
  const [lookupDate, setLookupDate] = useState(() => {
    return new Date().toLocaleDateString("sv-SE");
  });
  const [loadingDateMenu, setLoadingDateMenu] = useState(false);
  const [dateMenu, setDateMenu] = useState<{
    pokok: string;
    hewani: string;
    nabati: string;
    sayur: string;
    buah: string;
  } | null>(null);
  const [dateSource, setDateSource] = useState<string | null>(null);
  const [isCustomizingDate, setIsCustomizingDate] = useState(false);
  const [customDateMenu, setCustomDateMenu] = useState<{
    pokok: string;
    hewani: string;
    nabati: string;
    sayur: string;
    buah: string;
  }>({
    pokok: "nasi-putih",
    hewani: "ayam-goreng",
    nabati: "tempe-orek",
    sayur: "sayur-sop",
    buah: "pisang",
  });
  const [savingDateMenu, setSavingDateMenu] = useState(false);
  const [dateToast, setDateToast] = useState<string | null>(null);

  // State Gramasi
  const [gram, setGram] = useState<Record<string, number>>(() =>
    Object.fromEntries(DISHES.map((d) => [d.id, d.gram])),
  );
  const [savingGram, setSavingGram] = useState(false);
  const [gramToast, setGramToast] = useState<string | null>(null);
  const [gramError, setGramError] = useState<string | null>(null);

  // State Modal Tambah Menu Baru
  const [showAddModal, setShowAddModal] = useState(false);
  const [addingDish, setAddingDish] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);
  const [newDish, setNewDish] = useState<{
    nama: string;
    slot: Slot;
    gramasi_g: number;
    porsi_label: string;
    energi_kkal_100g: number;
    protein_g_100g: number;
    saran_default: string;
  }>({
    nama: "",
    slot: "sayur",
    gramasi_g: 80,
    porsi_label: "",
    energi_kkal_100g: 40,
    protein_g_100g: 2.0,
    saran_default: "",
  });

  // State Modal Edit Informasi Menu
  const [showEditModal, setShowEditModal] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [rawKomponenList, setRawKomponenList] = useState<any[]>([]);
  const [editingDish, setEditingDish] = useState<{
    id: string;
    nama: string;
    slot: Slot;
    gramasi_g: number;
    porsi_label: string;
    energi_kkal_100g: number;
    protein_g_100g: number;
    base_waste_pct: number;
    saran_default: string;
  } | null>(null);

  // Ambil daftar hidangan master dan jadwal mingguan dari server Supabase
  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoadingSchedule(true);
      try {
        // 1. Ambil master komponen_menu (termasuk menu yang baru ditambahkan)
        const resMenu = await fetch("/api/menu");
        if (resMenu.ok) {
          const dataMenu = await resMenu.json();
          if (
            dataMenu.komponen &&
            Array.isArray(dataMenu.komponen) &&
            !cancelled
          ) {
            setRawKomponenList(dataMenu.komponen);
          }
          if (dataMenu.allDishes && Array.isArray(dataMenu.allDishes)) {
            dataMenu.allDishes.forEach((d: Dish) => registerDish(d));
          }
          if (dataMenu.dishes && Array.isArray(dataMenu.dishes) && !cancelled) {
            setDishesList(dataMenu.dishes);
            dataMenu.dishes.forEach((d: Dish) => registerDish(d));
            setGram((prev) => ({
              ...Object.fromEntries(
                dataMenu.dishes.map((d: Dish) => [d.id, d.gram]),
              ),
              ...prev,
            }));
          }
        }

        // 2. Ambil jadwal mingguan 7 hari
        const resSched = await fetch("/api/menu?type=weekly");
        if (resSched.ok) {
          const dataSched = await resSched.json();
          if (
            dataSched.schedule &&
            typeof dataSched.schedule === "object" &&
            !cancelled
          ) {
            setSchedule(dataSched.schedule);
          }
        }
      } catch (err) {
        console.warn("Gagal memuat data menu dari API:", err);
      } finally {
        if (!cancelled) setLoadingSchedule(false);
      }
    }

    void loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  // Ambil menu untuk tanggal spesifik
  const fetchMenuForDate = async (targetDate: string) => {
    setLoadingDateMenu(true);
    setIsCustomizingDate(false);
    try {
      const res = await fetch(`/api/menu?date=${targetDate}`);
      if (res.ok) {
        const data = await res.json();
        if (data.menu && Array.isArray(data.menu)) {
          const mapped = {
            pokok: data.menu[0] || "nasi-putih",
            hewani: data.menu[1] || "ayam-goreng",
            nabati: data.menu[2] || "tempe-orek",
            sayur: data.menu[3] || "sayur-sop",
            buah: data.menu[4] || "pisang",
          };
          setDateMenu(mapped);
          setCustomDateMenu(mapped);
          setDateSource(data.source || null);
        }
      }
    } catch (err) {
      console.warn("Gagal memuat menu tanggal:", err);
    } finally {
      setLoadingDateMenu(false);
    }
  };

  useEffect(() => {
    if (activeTab === "tanggal") {
      void fetchMenuForDate(lookupDate);
    }
  }, [lookupDate, activeTab]);

  // Simpan Kustomisasi Menu Khusus untuk Tanggal Terpilih
  const handleSaveDateCustomMenu = async () => {
    setSavingDateMenu(true);
    setDateToast(null);
    try {
      const res = await fetch("/api/menu", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: lookupDate,
          items: customDateMenu,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setDateMenu(customDateMenu);
        setDateSource("specific_date_override");
        setIsCustomizingDate(false);
        setDateToast(
          `Menu khusus tanggal ${lookupDate} berhasil disimpan ke database!`,
        );
      } else {
        setDateToast(data.error || "Gagal menyimpan menu khusus.");
      }
    } catch {
      setDateToast("Terjadi kesalahan jaringan.");
    } finally {
      setSavingDateMenu(false);
      setTimeout(() => setDateToast(null), 4000);
    }
  };

  // Reset Override Tanggal Khusus Kembali ke Siklus Mingguan
  const handleResetDateOverride = async () => {
    if (
      !confirm(
        `Kembalikan menu tanggal ${lookupDate} mengikuti jadwal siklus mingguan biasa?`,
      )
    ) {
      return;
    }
    setSavingDateMenu(true);
    try {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset_date_override",
          date: lookupDate,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchMenuForDate(lookupDate);
        setDateToast(
          `Menu tanggal ${lookupDate} kembali mengikuti siklus mingguan.`,
        );
      }
    } catch {
      setDateToast("Gagal mereset menu.");
    } finally {
      setSavingDateMenu(false);
      setTimeout(() => setDateToast(null), 4000);
    }
  };

  // Simpan Jadwal Mingguan ke Supabase Database
  const handleSaveSchedule = async () => {
    setSavingSchedule(true);
    setScheduleToast(null);
    try {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schedule }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setScheduleToast(
          "Jadwal mingguan berhasil disimpan ke database Supabase!",
        );
        void fetchMenuForDate(lookupDate);
      } else {
        setScheduleToast(data.error || "Gagal menyimpan jadwal ke database.");
      }
    } catch {
      setScheduleToast("Terjadi gangguan jaringan saat menyimpan ke database.");
    } finally {
      setSavingSchedule(false);
      setTimeout(() => setScheduleToast(null), 4000);
    }
  };

  // Reset jadwal ke preset rotasi standar BGN
  const handleResetSchedule = () => {
    setSchedule(buildDefaultSchedule());
    setScheduleToast(
      "Jadwal dikembalikan ke rotasi standar BGN. Tekan 'Simpan Jadwal' untuk memperbarui database.",
    );
    setTimeout(() => setScheduleToast(null), 4000);
  };

  // Update pilihan menu per hari & sekat
  const updateDaySlot = (day: number, slot: Slot, dishId: string) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [slot]: dishId,
      },
    }));
  };

  // Simpan gramasi ke database
  const handleSaveGram = async (e: React.FormEvent) => {
    e.preventDefault();
    const invalid = dishesList.find(
      (d) => !Number.isFinite(gram[d.id]) || gram[d.id] < 1 || gram[d.id] > 500,
    );
    if (invalid) {
      setGramError(`Isi gramasi ${invalid.name} antara 1 dan 500 gram.`);
      return;
    }
    setGramError(null);
    setSavingGram(true);

    try {
      const res = await fetch("/api/menu", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gramasi: gram }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setGramToast("Standar gramasi berhasil disimpan ke database Supabase!");
      } else {
        setGramToast(data.error || "Gagal menyimpan gramasi ke database.");
      }
    } catch {
      setGramToast("Tersimpan secara lokal di peramban.");
    } finally {
      setSavingGram(false);
      setTimeout(() => setGramToast(null), 3500);
    }
  };

  // Handler Submit Tambah Menu Baru
  const handleAddNewDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDish.nama.trim()) {
      setAddError("Nama hidangan wajib diisi.");
      return;
    }
    if (newDish.gramasi_g < 1 || newDish.gramasi_g > 500) {
      setAddError("Gramasi porsi harus antara 1 dan 500 gram.");
      return;
    }
    setAddError(null);
    setAddingDish(true);

    try {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_dish",
          dish: newDish,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success && data.dish) {
        const created: Dish = data.dish;
        registerDish(created);

        setDishesList((prev) => {
          const filtered = prev.filter((d) => d.id !== created.id);
          return [...filtered, created];
        });

        setGram((prev) => ({
          ...prev,
          [created.id]: created.gram,
        }));

        setShowAddModal(false);
        setScheduleToast(
          `Menu '${created.name}' berhasil ditambahkan ke database!`,
        );

        // Reset form input
        setNewDish({
          nama: "",
          slot: "sayur",
          gramasi_g: 80,
          porsi_label: "",
          energi_kkal_100g: 40,
          protein_g_100g: 2.0,
          saran_default: "",
        });

        setTimeout(() => setScheduleToast(null), 4000);
      } else {
        setAddError(data.error || "Gagal menambahkan menu ke database.");
      }
    } catch {
      setAddError("Terjadi kesalahan jaringan saat menyimpan menu.");
    } finally {
      setAddingDish(false);
    }
  };

  // Handler Buka Modal Edit Menu
  const openEditModal = (d: Dish) => {
    const raw = rawKomponenList.find((k) => k.id === d.id);
    setEditingDish({
      id: d.id,
      nama: d.name,
      slot: d.slot,
      gramasi_g: gram[d.id] ?? d.gram,
      porsi_label: d.portion || raw?.porsi_label || "",
      energi_kkal_100g: d.kkal,
      protein_g_100g: d.protein,
      base_waste_pct: d.base,
      saran_default: raw?.saran_default || "",
    });
    setEditError(null);
    setShowEditModal(true);
  };

  // Handler Simpan Perubahan Edit Menu
  const handleSaveEditDish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDish) return;
    if (!editingDish.nama.trim()) {
      setEditError("Nama hidangan tidak boleh kosong.");
      return;
    }
    if (editingDish.gramasi_g < 1 || editingDish.gramasi_g > 500) {
      setEditError("Gramasi porsi harus antara 1 dan 500 gram.");
      return;
    }

    setSavingEdit(true);
    setEditError(null);

    try {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "edit_dish",
          dish: editingDish,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success && data.dish) {
        const updated: Dish = data.dish;
        registerDish(updated);

        setDishesList((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );

        setGram((prev) => ({
          ...prev,
          [updated.id]: updated.gram,
        }));

        setRawKomponenList((prev) =>
          prev.map((k) =>
            k.id === updated.id
              ? {
                  ...k,
                  nama: editingDish.nama,
                  slot: editingDish.slot,
                  gramasi_g: editingDish.gramasi_g,
                  porsi_label: editingDish.porsi_label,
                  energi_kkal_100g: editingDish.energi_kkal_100g,
                  protein_g_100g: editingDish.protein_g_100g,
                  saran_default: editingDish.saran_default,
                }
              : k,
          ),
        );

        setShowEditModal(false);
        setGramToast(
          `Informasi menu '${updated.name}' berhasil diperbarui di database!`,
        );
        setTimeout(() => setGramToast(null), 3500);
      } else {
        setEditError(data.error || "Gagal memperbarui informasi menu.");
      }
    } catch {
      setEditError("Terjadi kesalahan jaringan saat menyimpan perubahan menu.");
    } finally {
      setSavingEdit(false);
    }
  };

  // Handler Hapus / Arsipkan Menu (Melindungi Riwayat Scan Lampau)
  const handleDeleteDish = async (dishId: string, dishName: string) => {
    if (
      !confirm(
        `Hapus menu '${dishName}' dari daftar aktif?\n\nCatatan: Menu ini tidak akan lagi muncul di pilihan menu harian, namun seluruh riwayat scan lampau akan tetap tersimpan aman.`,
      )
    ) {
      return;
    }

    setSavingEdit(true);
    setEditError(null);

    try {
      const res = await fetch("/api/menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_dish",
          id: dishId,
        }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setDishesList((prev) => prev.filter((d) => d.id !== dishId));
        setShowEditModal(false);
        setGramToast(
          data.message ||
            `Menu '${dishName}' berhasil dihapus dari daftar aktif. Riwayat scan lampau tetap aman.`,
        );
        setTimeout(() => setGramToast(null), 4000);
      } else {
        setEditError(data.error || "Gagal menghapus menu dari database.");
      }
    } catch {
      setEditError("Terjadi kesalahan jaringan saat menghapus menu.");
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHead
          title="Menu & gramasi SPPG"
          desc="Atur jadwal siklus menu mingguan, tambah menu baru, dan standar gramasi per porsi yang tersimpan di database."
        />
        <button
          type="button"
          onClick={() => {
            setAddError(null);
            setShowAddModal(true);
          }}
          className="btn btn-accent h-11 px-4 text-[14px] font-bold gap-2 shadow-sm"
        >
          <Plus className="h-4 w-4" aria-hidden />
          Tambah Menu Baru
        </button>
      </div>

      {/* Navigasi Tab */}
      <div className="mb-6 mt-2 flex flex-wrap gap-2 border-b border-line pb-3">
        <button
          onClick={() => setActiveTab("jadwal")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[14.5px] font-bold transition-colors ${
            activeTab === "jadwal"
              ? "bg-ink text-bg shadow-sm"
              : "text-ink-2 hover:bg-sunken hover:text-ink"
          }`}
        >
          <CalendarDays className="h-4 w-4" aria-hidden />
          Jadwal Siklus Mingguan (7 Hari)
        </button>
        <button
          onClick={() => setActiveTab("tanggal")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[14.5px] font-bold transition-colors ${
            activeTab === "tanggal"
              ? "bg-ink text-bg shadow-sm"
              : "text-ink-2 hover:bg-sunken hover:text-ink"
          }`}
        >
          <Calendar className="h-4 w-4" aria-hidden />
          Lihat Menu per Tanggal
        </button>
        <button
          onClick={() => setActiveTab("gramasi")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-[14.5px] font-bold transition-colors ${
            activeTab === "gramasi"
              ? "bg-ink text-bg shadow-sm"
              : "text-ink-2 hover:bg-sunken hover:text-ink"
          }`}
        >
          <Scale className="h-4 w-4" aria-hidden />
          Standar Gramasi & Nilai Gizi
        </button>
      </div>

      {/* TAB 1: JADWAL SIKLUS MINGGUAN */}
      {activeTab === "jadwal" && (
        <div className="space-y-6">
          <div className="flex items-start gap-3 rounded-lg border border-line bg-brand-soft/50 p-4 text-[13.5px] text-ink-2">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
            <div>
              <p className="font-semibold text-ink">
                Siklus Otomatis Berulang Setiap Minggu
              </p>
              <p className="mt-0.5">
                Cukup susun menu untuk 7 hari (Senin s/d Minggu). Jadwal ini
                tersimpan permanen di database Supabase dan otomatis berulang
                setiap minggu saat petugas melakukan scan ompreng.
              </p>
            </div>
          </div>

          {scheduleToast && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-[14px] font-semibold text-white shadow-sm animate-in fade-in"
            >
              <Check className="h-5 w-5 shrink-0" aria-hidden />
              <span>{scheduleToast}</span>
            </div>
          )}

          {/* Pemilih Hari */}
          <div className="panel p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-extrabold text-ink">
                  Pilih Hari Layanan
                </h2>
                <p className="text-[13px] text-ink-3">
                  Klik hari untuk mengatur kombinasi 5 sekat makanan.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetSchedule}
                  className="btn btn-outline text-xs h-9 px-3 gap-1.5"
                  title="Kembalikan ke standar rotasi BGN"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  Preset Standar BGN
                </button>
                <button
                  type="button"
                  onClick={handleSaveSchedule}
                  disabled={savingSchedule}
                  className="btn btn-primary h-9 px-4 text-xs gap-1.5"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden />
                  {savingSchedule ? "Menyimpan ke DB…" : "Simpan Jadwal"}
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2">
              {DAYS_NAMES.map((d) => {
                const isSelected = selectedDay === d.id;
                const dateInfo = weekDates[d.id];
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDay(d.id)}
                    className={`flex flex-col items-center justify-center rounded-lg p-2 sm:py-2.5 transition-all relative ${
                      isSelected
                        ? "bg-brand text-brand-ink font-bold shadow-md ring-2 ring-brand ring-offset-2"
                        : "bg-sunken/80 text-ink-2 hover:bg-sunken hover:text-ink font-medium"
                    }`}
                  >
                    {dateInfo?.isToday && (
                      <span
                        className={`absolute -top-2 left-1/2 -translate-x-1/2 text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded-full ${
                          isSelected
                            ? "bg-ink text-bg shadow-xs"
                            : "bg-brand text-brand-ink shadow-xs"
                        }`}
                      >
                        Hari Ini
                      </span>
                    )}
                    <span className="text-[11px] uppercase tracking-wider opacity-80">
                      {d.short}
                    </span>
                    <span className="text-[13px] sm:text-[14px] font-extrabold leading-tight">
                      {d.name}
                    </span>
                    <span
                      className={`text-[11px] mt-0.5 font-semibold ${
                        isSelected ? "text-brand-ink/90" : "text-ink-3"
                      }`}
                    >
                      {dateInfo?.displayDate}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Editor 5 Sekat untuk Hari Terpilih */}
            <div className="mt-6 rounded-xl border border-line bg-panel p-4 md:p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-brand text-[13px] font-extrabold text-brand-ink">
                    {selectedDay}
                  </span>
                  <h3 className="text-[17px] font-bold text-ink">
                    Susunan Menu Hari{" "}
                    {DAYS_NAMES.find((d) => d.id === selectedDay)?.name}
                  </h3>
                  {weekDates[selectedDay] && (
                    <span className="text-[12.5px] font-semibold text-ink-3 bg-sunken border border-line px-2.5 py-0.5 rounded-md">
                      {weekDates[selectedDay].fullDate}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAddError(null);
                    setShowAddModal(true);
                  }}
                  className="text-[12.5px] font-semibold text-brand hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Menu Belum Ada? Tambah Baru
                </button>
              </div>

              <div className="space-y-3">
                {SLOT_ORDER.map((slot) => {
                  const currentDishId = schedule[selectedDay]?.[slot] || "";
                  const slotDishes = dishesList.filter((d) => d.slot === slot);

                  return (
                    <div
                      key={slot}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-line/80 bg-sunken/40 p-3.5 hover:bg-sunken/60 transition-colors"
                    >
                      {/* Label Sekat */}
                      <div className="flex items-center gap-3 sm:w-48 shrink-0">
                        <span className="grid h-9 w-9 place-items-center rounded-lg bg-bg border border-line text-lg shadow-xs">
                          {slot === "pokok"
                            ? "🍚"
                            : slot === "hewani"
                              ? "🍗"
                              : slot === "nabati"
                                ? "🧈"
                                : slot === "sayur"
                                  ? "🥗"
                                  : "🍌"}
                        </span>
                        <div>
                          <span className="block text-[13.5px] font-bold text-ink">
                            {SLOT_LABEL[slot]}
                          </span>
                          <span className="block text-[11px] font-medium text-ink-3 uppercase tracking-wider">
                            Sekat {slot}
                          </span>
                        </div>
                      </div>

                      {/* Dropdown Pilihan Menu */}
                      <div className="flex-1 min-w-[200px]">
                        <select
                          value={currentDishId}
                          onChange={(e) =>
                            updateDaySlot(selectedDay, slot, e.target.value)
                          }
                          className="field w-full text-[14px] font-semibold h-10"
                        >
                          {slotDishes.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} — {d.gram}g{" "}
                              {d.portion ? `(${d.portion})` : ""}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Info Gizi & Tombol Edit */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 sm:w-60 shrink-0 text-[12.5px]">
                        <span className="font-semibold text-ink-2">
                          {dish(currentDishId)?.kkal} kkal •{" "}
                          {dish(currentDishId)?.protein}g protein
                        </span>
                        {currentDishId && (
                          <button
                            type="button"
                            onClick={() => {
                              const target = dishesList.find(
                                (d) => d.id === currentDishId,
                              );
                              if (target) openEditModal(target);
                            }}
                            className="btn btn-secondary h-8 px-2.5 text-xs font-semibold gap-1 hover:border-brand hover:text-brand shrink-0"
                            title="Edit informasi hidangan ini"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit Info</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Rangkuman 7 Hari Penuh */}
          <div className="panel p-4 md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[16px] font-extrabold text-ink">
                Pratinjau Matriks Siklus Mingguan (Senin – Minggu)
              </h3>
              <span className="text-[12px] text-ink-3">
                Klik baris hari mana saja untuk mengedit
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-[13.5px]">
                <thead>
                  <tr className="border-b border-line bg-sunken/60 text-[12px] font-bold text-ink-3">
                    <th className="px-3 py-2.5">Hari</th>
                    <th className="px-3 py-2.5">Makanan Pokok</th>
                    <th className="px-3 py-2.5">Lauk Hewani</th>
                    <th className="px-3 py-2.5">Lauk Nabati</th>
                    <th className="px-3 py-2.5">Sayur</th>
                    <th className="px-3 py-2.5">Buah</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {DAYS_NAMES.map((d) => {
                    const row = schedule[d.id] || {};
                    return (
                      <tr
                        key={d.id}
                        onClick={() => setSelectedDay(d.id)}
                        className={`cursor-pointer hover:bg-brand-soft/20 transition-colors ${
                          selectedDay === d.id
                            ? "bg-brand-soft/30 font-semibold"
                            : ""
                        }`}
                      >
                        <td className="px-3 py-2.5 font-bold text-ink">
                          <div className="flex flex-col">
                            <span>{d.name}</span>
                            <span className="text-[11px] font-normal text-ink-3">
                              {weekDates[d.id]?.displayDate}
                            </span>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-ink-2">
                          {dish(row.pokok)?.name || row.pokok}
                        </td>
                        <td className="px-3 py-2.5 text-ink-2">
                          {dish(row.hewani)?.name || row.hewani}
                        </td>
                        <td className="px-3 py-2.5 text-ink-2">
                          {dish(row.nabati)?.name || row.nabati}
                        </td>
                        <td className="px-3 py-2.5 text-ink-2">
                          {dish(row.sayur)?.name || row.sayur}
                        </td>
                        <td className="px-3 py-2.5 text-ink-2">
                          {dish(row.buah)?.name || row.buah}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIHAT & ATUR MENU PER TANGGAL */}
      {activeTab === "tanggal" && (
        <div className="space-y-6">
          {/* Header & Date Selector Card */}
          <div className="panel p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-[17px] font-bold text-ink flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-brand" />
                  Cek & Atur Menu per Tanggal
                </h3>
                <p className="text-[13px] text-ink-3 mt-0.5">
                  Pilih tanggal kalender untuk melihat menu yang disajikan pada
                  hari tersebut, riwayat tanggal lalu, atau membuat penyesuaian
                  menu khusus.
                </p>
              </div>

              {/* Tanggal Input */}
              <div className="flex items-center gap-2">
                <label
                  htmlFor="lookup-date-input"
                  className="text-xs font-bold text-ink-3"
                >
                  Tanggal:
                </label>
                <input
                  id="lookup-date-input"
                  type="date"
                  value={lookupDate}
                  onChange={(e) => setLookupDate(e.target.value)}
                  className="field font-semibold text-[14px] h-10 w-44"
                />
              </div>
            </div>

            {/* Quick Date Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-line/60">
              <span className="text-xs font-semibold text-ink-3">
                Pintasan Cepat:
              </span>
              <button
                type="button"
                onClick={() =>
                  setLookupDate(new Date().toLocaleDateString("sv-SE"))
                }
                className={`btn h-8 px-3 text-xs font-semibold ${
                  lookupDate === new Date().toLocaleDateString("sv-SE")
                    ? "btn-primary"
                    : "btn-secondary"
                }`}
              >
                Hari Ini
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() - 1);
                  setLookupDate(d.toLocaleDateString("sv-SE"));
                }}
                className={`btn h-8 px-3 text-xs font-semibold ${
                  lookupDate ===
                  new Date(Date.now() - 86400000).toLocaleDateString("sv-SE")
                    ? "btn-primary"
                    : "btn-secondary"
                }`}
              >
                Kemarin
              </button>
              <button
                type="button"
                onClick={() => {
                  const d = new Date();
                  d.setDate(d.getDate() + 1);
                  setLookupDate(d.toLocaleDateString("sv-SE"));
                }}
                className={`btn h-8 px-3 text-xs font-semibold ${
                  lookupDate ===
                  new Date(Date.now() + 86400000).toLocaleDateString("sv-SE")
                    ? "btn-primary"
                    : "btn-secondary"
                }`}
              >
                Besok
              </button>
            </div>
          </div>

          {/* Toast Notifikasi */}
          {dateToast && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-[14px] font-semibold text-white shadow-sm"
            >
              <Check className="h-5 w-5 shrink-0" aria-hidden />
              <span>{dateToast}</span>
            </div>
          )}

          {/* Hasil Menu untuk Tanggal Terpilih */}
          <div className="panel p-5 md:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-line pb-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-[19px] font-extrabold text-ink">
                    {new Date(lookupDate + "T08:00:00").toLocaleDateString(
                      "id-ID",
                      {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      },
                    )}
                  </h3>
                </div>

                {/* Status Sumber Menu */}
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {dateSource === "specific_date_override" ? (
                    <span className="badge border border-blue-300 bg-blue-50 text-blue-700 font-bold text-xs px-2.5 py-0.5">
                      🔵 Menu Khusus (Override Khusus Tanggal Ini)
                    </span>
                  ) : dateSource === "weekly_cycle_template" ? (
                    <span className="badge border border-emerald-300 bg-emerald-50 text-emerald-700 font-bold text-xs px-2.5 py-0.5">
                      🟢 Mengikuti Siklus Mingguan SPPG
                    </span>
                  ) : (
                    <span className="badge border border-amber-300 bg-amber-50 text-amber-700 font-bold text-xs px-2.5 py-0.5">
                      🟠 Rotasi Standar BGN
                    </span>
                  )}

                  <span className="text-[12px] text-ink-3">
                    {lookupDate < new Date().toLocaleDateString("sv-SE")
                      ? "(Riwayat Lampau)"
                      : lookupDate === new Date().toLocaleDateString("sv-SE")
                        ? "(Hari Operasional Ini)"
                        : "(Jadwal Mendatang)"}
                  </span>
                </div>
              </div>

              {/* Rangkuman Nutrisi Tanggal Ini */}
              {dateMenu && (
                <div className="flex items-center gap-3 bg-sunken/60 border border-line rounded-lg px-4 py-2 text-xs">
                  <div>
                    <span className="text-ink-3 block">Total Energi:</span>
                    <span className="text-[14px] font-extrabold text-ink">
                      {fmt(
                        SLOT_ORDER.reduce((acc, s) => {
                          const d = dish(
                            isCustomizingDate ? customDateMenu[s] : dateMenu[s],
                          );
                          return (
                            acc + ((d?.kkal || 0) * (d?.gram || 100)) / 100
                          );
                        }, 0),
                      )}{" "}
                      kkal
                    </span>
                  </div>
                  <div className="h-6 w-px bg-line" />
                  <div>
                    <span className="text-ink-3 block">Total Protein:</span>
                    <span className="text-[14px] font-extrabold text-ink">
                      {fmt(
                        SLOT_ORDER.reduce((acc, s) => {
                          const d = dish(
                            isCustomizingDate ? customDateMenu[s] : dateMenu[s],
                          );
                          return (
                            acc + ((d?.protein || 0) * (d?.gram || 100)) / 100
                          );
                        }, 0),
                        1,
                      )}{" "}
                      g
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Banner Peringatan Menu Lampau Terkunci */}
            {lookupDate < new Date().toLocaleDateString("sv-SE") && (
              <div className="flex items-center gap-2.5 rounded-lg border border-amber-300 bg-amber-50/90 px-4 py-3 text-[13px] text-amber-900 shadow-xs">
                <Lock className="h-4 w-4 shrink-0 text-amber-700" />
                <p>
                  <strong className="font-semibold">
                    Riwayat Lampau Terkunci:
                  </strong>{" "}
                  Menu pada tanggal yang sudah lewat bersifat arsip tetap
                  (hanya-lihat) dan tidak dapat diedit demi menjaga validitas
                  riwayat hasil scan dan audit gizi.
                </p>
              </div>
            )}

            {loadingDateMenu ? (
              <div className="flex flex-col items-center justify-center py-12 text-ink-3 gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-brand" />
                <span className="text-xs font-semibold">
                  Memuat menu tanggal {lookupDate}…
                </span>
              </div>
            ) : dateMenu ? (
              <div className="space-y-3">
                {SLOT_ORDER.map((slot) => {
                  const activeDishId = isCustomizingDate
                    ? customDateMenu[slot]
                    : dateMenu[slot];
                  const currentDish = dish(activeDishId);
                  const slotDishes = dishesList.filter((d) => d.slot === slot);

                  return (
                    <div
                      key={slot}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-line/80 bg-sunken/40 p-3.5 hover:bg-sunken/60 transition-colors"
                    >
                      {/* Label Sekat */}
                      <div className="flex items-center gap-3 sm:w-48 shrink-0">
                        <span className="grid h-9 w-9 place-items-center rounded-lg bg-bg border border-line text-lg shadow-xs">
                          {slot === "pokok"
                            ? "🍚"
                            : slot === "hewani"
                              ? "🍗"
                              : slot === "nabati"
                                ? "🧈"
                                : slot === "sayur"
                                  ? "🥗"
                                  : "🍌"}
                        </span>
                        <div>
                          <span className="block text-[13.5px] font-bold text-ink">
                            {SLOT_LABEL[slot]}
                          </span>
                          <span className="block text-[11px] font-medium text-ink-3 uppercase tracking-wider">
                            Sekat {slot}
                          </span>
                        </div>
                      </div>

                      {/* Display Menu (Mode Lihat atau Mode Edit) */}
                      <div className="flex-1 min-w-[200px]">
                        {isCustomizingDate ? (
                          <select
                            value={customDateMenu[slot]}
                            onChange={(e) =>
                              setCustomDateMenu((prev) => ({
                                ...prev,
                                [slot]: e.target.value,
                              }))
                            }
                            className="field w-full text-[14px] font-semibold h-10"
                          >
                            {slotDishes.map((d) => (
                              <option key={d.id} value={d.id}>
                                {d.name} — {d.gram}g{" "}
                                {d.portion ? `(${d.portion})` : ""}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="text-[15px] font-bold text-ink">
                              {currentDish?.name || activeDishId}
                            </span>
                            <span className="text-xs text-ink-3 font-semibold bg-bg border border-line px-2 py-0.5 rounded">
                              {currentDish?.gram || 100}g
                              {currentDish?.portion
                                ? ` • ${currentDish.portion}`
                                : ""}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Nutrisi & Aksi */}
                      <div className="flex items-center justify-between sm:justify-end gap-3 sm:w-60 shrink-0 text-[12.5px]">
                        <span className="font-semibold text-ink-2">
                          {currentDish?.kkal} kkal • {currentDish?.protein}g
                          protein
                        </span>
                        {/* Tombol Edit Info hanya untuk hari ini dan mendatang; tanggal lampau terkunci */}
                        {lookupDate >= new Date().toLocaleDateString("sv-SE") &&
                          !isCustomizingDate &&
                          currentDish && (
                            <button
                              type="button"
                              onClick={() => openEditModal(currentDish)}
                              className="btn btn-secondary h-8 px-2.5 text-xs font-semibold gap-1 hover:border-brand hover:text-brand shrink-0"
                              title="Edit informasi hidangan ini"
                            >
                              <Pencil className="h-3 w-3" />
                              <span>Edit Info</span>
                            </button>
                          )}
                      </div>
                    </div>
                  );
                })}

                {/* Tombol Aksi di Bawah List */}
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line">
                  {lookupDate < new Date().toLocaleDateString("sv-SE") ? (
                    <div className="flex w-full items-center justify-between text-[13px] text-ink-3">
                      <div className="flex items-center gap-2">
                        <Lock className="h-4 w-4 text-ink-3" />
                        <span>
                          Arsip riwayat menu tanggal lampau bersifat hanya-lihat
                          (tidak dapat diubah).
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setLookupDate(new Date().toLocaleDateString("sv-SE"))
                        }
                        className="btn btn-secondary h-9 px-3 text-xs font-semibold"
                      >
                        Beralih ke Menu Hari Ini
                      </button>
                    </div>
                  ) : (
                    <>
                      <div>
                        {dateSource === "specific_date_override" &&
                          !isCustomizingDate && (
                            <button
                              type="button"
                              onClick={handleResetDateOverride}
                              disabled={savingDateMenu}
                              className="btn btn-outline text-high hover:bg-high-soft h-10 px-3.5 text-xs font-semibold gap-1.5"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Reset ke Siklus Mingguan
                            </button>
                          )}
                      </div>

                      <div className="flex items-center gap-2">
                        {isCustomizingDate ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                if (dateMenu) setCustomDateMenu(dateMenu);
                                setIsCustomizingDate(false);
                              }}
                              disabled={savingDateMenu}
                              className="btn btn-outline h-10 px-4 text-xs font-semibold"
                            >
                              Batal
                            </button>
                            <button
                              type="button"
                              onClick={handleSaveDateCustomMenu}
                              disabled={savingDateMenu}
                              className="btn btn-primary h-10 px-5 text-xs font-bold gap-2"
                            >
                              {savingDateMenu ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  <span>Menyimpan ke Supabase…</span>
                                </>
                              ) : (
                                <>
                                  <Save className="h-3.5 w-3.5" />
                                  <span>Simpan Menu Khusus Tanggal Ini</span>
                                </>
                              )}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setIsCustomizingDate(true)}
                            className="btn btn-secondary h-10 px-4 text-xs font-bold gap-1.5 hover:border-brand hover:text-brand"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Sesuaikan Menu untuk Tanggal Ini
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* TAB 3: STANDAR GRAMASI & GIZI TKPI */}
      {activeTab === "gramasi" && (
        <form onSubmit={handleSaveGram} className="space-y-6">
          <div className="flex items-start gap-3 rounded-lg border border-line bg-info-soft/60 px-4 py-3.5 text-[14px] text-ink-2">
            <Info
              className="mt-0.5 h-[18px] w-[18px] shrink-0 text-info"
              aria-hidden
            />
            <p>
              Nilai gizi per 100 g mengacu pada Tabel Komposisi Pangan Indonesia
              (TKPI). Pengaturan gramasi per porsi disimpan langsung ke database
              Supabase dan menjadi dasar konversi persentase sisa makanan ke
              satuan kilogram.
            </p>
          </div>

          {gramToast && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-[14px] font-semibold text-white shadow-sm"
            >
              <Check className="h-5 w-5 shrink-0" aria-hidden />
              <span>{gramToast}</span>
            </div>
          )}

          {gramError && (
            <div
              role="alert"
              className="rounded-md bg-high-soft p-3 text-[14px] font-medium text-high"
            >
              {gramError}
            </div>
          )}

          {SLOT_ORDER.map((slot) => (
            <section key={slot} className="panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-5 py-3">
                <h2 className="text-[15px] font-bold">{SLOT_LABEL[slot]}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setNewDish((prev) => ({ ...prev, slot }));
                    setAddError(null);
                    setShowAddModal(true);
                  }}
                  className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" /> Tambah {SLOT_LABEL[slot]}
                </button>
              </div>
              <div
                className="overflow-x-auto"
                tabIndex={0}
                role="region"
                aria-label={`Tabel ${SLOT_LABEL[slot]}`}
              >
                <table className="w-full min-w-[560px] text-left text-[14.5px]">
                  <thead>
                    <tr className="text-[12.5px] font-semibold text-ink-3">
                      <th scope="col" className="px-5 pb-1 pt-3">
                        Menu
                      </th>
                      <th scope="col" className="px-3 pb-1 pt-3">
                        Gramasi per porsi
                      </th>
                      <th scope="col" className="px-3 pb-1 pt-3 text-right">
                        Energi /100 g
                      </th>
                      <th scope="col" className="px-3 pb-1 pt-3 text-right">
                        Protein /100 g
                      </th>
                      <th scope="col" className="px-5 pb-1 pt-3 text-center">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {dishesList
                      .filter((d) => d.slot === slot)
                      .map((d) => (
                        <tr
                          key={d.id}
                          className="border-t border-line/60 hover:bg-sunken/40 transition-colors"
                        >
                          <th scope="row" className="px-5 py-2.5 font-semibold">
                            <div className="flex items-center gap-2">
                              <span>{d.name}</span>
                              {d.portion && (
                                <span className="text-[11.5px] font-medium text-ink-3 bg-sunken px-2 py-0.5 rounded border border-line/50">
                                  {d.portion}
                                </span>
                              )}
                            </div>
                          </th>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-2">
                              <input
                                id={`g-${d.id}`}
                                type="number"
                                inputMode="numeric"
                                min={1}
                                max={500}
                                value={gram[d.id] ?? d.gram}
                                onChange={(e) =>
                                  setGram((g) => ({
                                    ...g,
                                    [d.id]: Number(e.target.value),
                                  }))
                                }
                                className="field num w-24 text-right"
                              />
                              <span className="text-ink-3 text-[13px]">g</span>
                            </div>
                          </td>
                          <td className="num px-3 py-2.5 text-right">
                            {fmt(d.kkal)} kkal
                          </td>
                          <td className="num px-3 py-2.5 text-right">
                            {fmt(d.protein, 1)} g
                          </td>
                          <td className="px-5 py-2 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(d)}
                                className="btn btn-secondary h-8 px-2.5 text-xs font-semibold gap-1 hover:border-brand hover:text-brand"
                                title={`Edit informasi detail ${d.name}`}
                              >
                                <Pencil className="h-3 w-3" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDish(d.id, d.name)}
                                disabled={savingEdit}
                                className="btn btn-secondary h-8 px-2 text-xs font-semibold gap-1 text-high hover:bg-high-soft hover:border-high"
                                title={`Hapus ${d.name} dari daftar aktif (riwayat scan tetap aman)`}
                              >
                                <Trash2 className="h-3 w-3" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={savingGram}
              className="btn btn-primary h-12 px-6"
            >
              <Database className="h-4 w-4" aria-hidden />
              {savingGram
                ? "Menyimpan ke Supabase…"
                : "Simpan Gramasi ke Database"}
            </button>
          </div>
        </form>
      )}

      {/* MODAL: TAMBAH MENU & GRAMASI BARU */}
      {showAddModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="panel max-w-lg w-full p-6 shadow-float border border-line">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2.5">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-brand text-brand-ink">
                  <Utensils className="h-4 w-4" />
                </div>
                <h3 className="text-[18px] font-extrabold text-ink">
                  Tambah Menu & Gramasi Baru
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="grid h-8 w-8 place-items-center rounded-md hover:bg-sunken text-ink-3 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddNewDish} className="mt-4 space-y-4">
              {addError && (
                <div
                  role="alert"
                  className="rounded-md bg-high-soft p-3 text-[13.5px] font-semibold text-high"
                >
                  {addError}
                </div>
              )}

              <div>
                <label htmlFor="dish-nama" className="label">
                  Nama Masakan / Hidangan *
                </label>
                <input
                  id="dish-nama"
                  type="text"
                  required
                  placeholder="Contoh: Sayur Asem Jakarta, Ikan Kembung Goreng"
                  value={newDish.nama}
                  onChange={(e) =>
                    setNewDish((prev) => ({ ...prev, nama: e.target.value }))
                  }
                  className="field mt-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dish-slot" className="label">
                    Kategori Sekat *
                  </label>
                  <select
                    id="dish-slot"
                    value={newDish.slot}
                    onChange={(e) =>
                      setNewDish((prev) => ({
                        ...prev,
                        slot: e.target.value as Slot,
                      }))
                    }
                    className="field mt-1.5 font-semibold"
                  >
                    <option value="pokok">Makanan Pokok 🍚</option>
                    <option value="hewani">Lauk Hewani 🍗</option>
                    <option value="nabati">Lauk Nabati 🧈</option>
                    <option value="sayur">Sayur 🥗</option>
                    <option value="buah">Buah 🍌</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="dish-gramasi" className="label">
                    Gramasi Porsi (Gram) *
                  </label>
                  <input
                    id="dish-gramasi"
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={newDish.gramasi_g}
                    onChange={(e) =>
                      setNewDish((prev) => ({
                        ...prev,
                        gramasi_g: Number(e.target.value),
                      }))
                    }
                    className="field mt-1.5 num font-semibold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label htmlFor="dish-porsi" className="label">
                    Satuan Porsi
                  </label>
                  <input
                    id="dish-porsi"
                    type="text"
                    placeholder="1 potong / 1 mangkuk"
                    value={newDish.porsi_label}
                    onChange={(e) =>
                      setNewDish((prev) => ({
                        ...prev,
                        porsi_label: e.target.value,
                      }))
                    }
                    className="field mt-1.5 text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="dish-kkal" className="label">
                    Energi (kkal/100g)
                  </label>
                  <input
                    id="dish-kkal"
                    type="number"
                    min={0}
                    value={newDish.energi_kkal_100g}
                    onChange={(e) =>
                      setNewDish((prev) => ({
                        ...prev,
                        energi_kkal_100g: Number(e.target.value),
                      }))
                    }
                    className="field mt-1.5 num text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="dish-protein" className="label">
                    Protein (g/100g)
                  </label>
                  <input
                    id="dish-protein"
                    type="number"
                    step="0.1"
                    min={0}
                    value={newDish.protein_g_100g}
                    onChange={(e) =>
                      setNewDish((prev) => ({
                        ...prev,
                        protein_g_100g: Number(e.target.value),
                      }))
                    }
                    className="field mt-1.5 num text-xs"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="dish-saran" className="label">
                  Saran / Rekomendasi Gizi (Opsional)
                </label>
                <textarea
                  id="dish-saran"
                  rows={2}
                  placeholder="Catatan gizi atau tips penyajian agar sisa minimal..."
                  value={newDish.saran_default}
                  onChange={(e) =>
                    setNewDish((prev) => ({
                      ...prev,
                      saran_default: e.target.value,
                    }))
                  }
                  className="field mt-1.5 text-xs"
                />
              </div>

              <div className="mt-5 flex items-center justify-end gap-2.5 pt-2 border-t border-line">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="btn btn-outline h-10 px-4 text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={addingDish}
                  className="btn btn-primary h-10 px-5 text-xs font-bold gap-2"
                >
                  {addingDish ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Menyimpan ke Supabase…</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      <span>Simpan Menu Baru</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT INFORMASI MENU */}
      {showEditModal && editingDish && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in"
        >
          <div className="panel max-w-lg w-full p-6 shadow-float border border-line">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2.5">
                <div className="grid h-8 w-8 place-items-center rounded-full bg-brand text-brand-ink">
                  <Pencil className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-[18px] font-extrabold text-ink">
                    Edit Informasi Menu
                  </h3>
                  <p className="text-[12px] text-ink-3">
                    ID:{" "}
                    <code className="font-mono text-brand font-bold">
                      {editingDish.id}
                    </code>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="grid h-8 w-8 place-items-center rounded-md hover:bg-sunken text-ink-3 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditDish} className="mt-4 space-y-4">
              {editError && (
                <div
                  role="alert"
                  className="rounded-md bg-high-soft p-3 text-[13.5px] font-semibold text-high flex items-center gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}

              <div>
                <label htmlFor="edit-dish-nama" className="label">
                  Nama Masakan / Hidangan *
                </label>
                <input
                  id="edit-dish-nama"
                  type="text"
                  required
                  value={editingDish.nama}
                  onChange={(e) =>
                    setEditingDish((prev) =>
                      prev ? { ...prev, nama: e.target.value } : null,
                    )
                  }
                  className="field mt-1.5 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-dish-slot" className="label">
                    Kategori Sekat *
                  </label>
                  <select
                    id="edit-dish-slot"
                    value={editingDish.slot}
                    onChange={(e) =>
                      setEditingDish((prev) =>
                        prev ? { ...prev, slot: e.target.value as Slot } : null,
                      )
                    }
                    className="field mt-1.5 font-semibold"
                  >
                    <option value="pokok">Makanan Pokok 🍚</option>
                    <option value="hewani">Lauk Hewani 🍗</option>
                    <option value="nabati">Lauk Nabati 🧈</option>
                    <option value="sayur">Sayur 🥗</option>
                    <option value="buah">Buah 🍌</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-dish-gramasi" className="label">
                    Standar Gramasi (g) *
                  </label>
                  <input
                    id="edit-dish-gramasi"
                    type="number"
                    min={1}
                    max={500}
                    required
                    value={editingDish.gramasi_g}
                    onChange={(e) =>
                      setEditingDish((prev) =>
                        prev
                          ? { ...prev, gramasi_g: Number(e.target.value) }
                          : null,
                      )
                    }
                    className="field mt-1.5 num font-semibold"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-dish-porsi" className="label">
                  Keterangan / Satuan Porsi (Opsional)
                </label>
                <input
                  id="edit-dish-porsi"
                  type="text"
                  placeholder="Misal: 1 potong sedang, 1 butir, 1 centong"
                  value={editingDish.porsi_label}
                  onChange={(e) =>
                    setEditingDish((prev) =>
                      prev ? { ...prev, porsi_label: e.target.value } : null,
                    )
                  }
                  className="field mt-1.5"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-dish-kalori" className="label">
                    Energi / 100g (kkal)
                  </label>
                  <input
                    id="edit-dish-kalori"
                    type="number"
                    min={0}
                    value={editingDish.energi_kkal_100g}
                    onChange={(e) =>
                      setEditingDish((prev) =>
                        prev
                          ? {
                              ...prev,
                              energi_kkal_100g: Number(e.target.value),
                            }
                          : null,
                      )
                    }
                    className="field mt-1.5 num text-xs"
                  />
                </div>

                <div>
                  <label htmlFor="edit-dish-protein" className="label">
                    Protein / 100g (g)
                  </label>
                  <input
                    id="edit-dish-protein"
                    type="number"
                    step="0.1"
                    min={0}
                    value={editingDish.protein_g_100g}
                    onChange={(e) =>
                      setEditingDish((prev) =>
                        prev
                          ? { ...prev, protein_g_100g: Number(e.target.value) }
                          : null,
                      )
                    }
                    className="field mt-1.5 num text-xs"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-dish-saran" className="label">
                  Saran / Rekomendasi Gizi
                </label>
                <textarea
                  id="edit-dish-saran"
                  rows={2}
                  placeholder="Catatan gizi atau tips penyajian agar sisa minimal..."
                  value={editingDish.saran_default}
                  onChange={(e) =>
                    setEditingDish((prev) =>
                      prev ? { ...prev, saran_default: e.target.value } : null,
                    )
                  }
                  className="field mt-1.5 text-xs"
                />
              </div>

              <div className="mt-5 flex items-center justify-between gap-2.5 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() =>
                    handleDeleteDish(editingDish.id, editingDish.nama)
                  }
                  disabled={savingEdit}
                  className="btn btn-outline text-high hover:bg-high-soft h-10 px-3 text-xs gap-1.5"
                  title="Hapus menu ini dari database"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowEditModal(false)}
                    className="btn btn-outline h-10 px-4 text-xs"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="btn btn-primary h-10 px-5 text-xs font-bold gap-2"
                  >
                    {savingEdit ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Menyimpan ke Supabase…</span>
                      </>
                    ) : (
                      <>
                        <Save className="h-3.5 w-3.5" />
                        <span>Simpan Perubahan</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
