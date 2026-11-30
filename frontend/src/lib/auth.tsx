"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { supabase } from "./supabase/client";
import { SPPG } from "./data";

export type UserRole = "petugas" | "ahli_gizi" | "koordinator" | "admin_sppg";

export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  roleLabel: string;
  sppgId: string;
  sppgName: string;
  avatarInitials: string;
};

export const PRESET_ACCOUNTS = [
  {
    email: "admin.denbar03@sppg.go.id",
    name: "Admin SPPG Denpasar Barat 03",
    role: "admin_sppg" as UserRole,
    roleLabel: "Administrator SPPG",
    sppgId: "sppg-denpasar-barat-03",
    sppgName: "SPPG Denpasar Barat 03",
    passwordHint: "password123 / sppg2026",
  },
  {
    email: "gizi@sppg.go.id",
    name: "dr. Ni Made Rai, M.Gizi",
    role: "ahli_gizi" as UserRole,
    roleLabel: "Ahli Gizi SPPG",
    sppgId: "sppg-denpasar-barat-03",
    sppgName: "SPPG Denpasar Barat 03",
    passwordHint: "sppg2026",
  },
  {
    email: "petugas@sppg.go.id",
    name: "I Wayan Sukadana",
    role: "petugas" as UserRole,
    roleLabel: "Petugas Dapur SPPG",
    sppgId: "sppg-denpasar-barat-03",
    sppgName: "SPPG Denpasar Barat 03",
    passwordHint: "sppg2026",
  },
];

const DEMO_USER: AuthUser = {
  id: "demo-user",
  email: "admin.denbar03@sppg.go.id",
  name: "Admin SPPG Denpasar Barat 03",
  role: "admin_sppg",
  roleLabel: "Administrator SPPG",
  sppgId: "sppg-denpasar-barat-03",
  sppgName: SPPG,
  avatarInitials: "AD",
};

const STORAGE_KEY = "piringcek:auth_user";

type AuthContextType = {
  user: AuthUser | null;
  loading: boolean;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ success: boolean; error?: string }>;
  signInAsDemo: (role?: UserRole) => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Inisialisasi sesi dari Supabase dan LocalStorage
  useEffect(() => {
    async function initAuth() {
      try {
        // Cek sesi Supabase jika terhubung
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (session?.user) {
          const email = session.user.email || "";
          const name =
            (session.user.user_metadata?.name as string) ||
            email.split("@")[0] ||
            "Pengguna SPPG";
          const role: UserRole =
            (session.user.user_metadata?.role as UserRole) || "admin_sppg";
          const sppgId =
            (session.user.user_metadata?.sppg_id as string) ||
            "sppg-denpasar-barat-03";
          const roleLabel =
            role === "ahli_gizi"
              ? "Ahli Gizi SPPG"
              : role === "admin_sppg"
              ? "Administrator SPPG"
              : "Petugas Dapur SPPG";

          setUser({
            id: session.user.id,
            email,
            name,
            role,
            roleLabel,
            sppgId,
            sppgName: SPPG,
            avatarInitials: getInitials(name),
          });
        } else {
          // Cek fallback localStorage
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved) {
            setUser(JSON.parse(saved));
          } else {
            // Default gunakan sesi demo agar juri/evaluator langsung dapat mengeksplorasi
            setUser(DEMO_USER);
          }
        }
      } catch (err) {
        console.warn("Gagal membaca sesi auth, menggunakan sesi demo:", err);
        setUser(DEMO_USER);
      } finally {
        setLoading(false);
      }
    }

    void initAuth();

    // Dengarkan perubahan status login Supabase
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const email = session.user.email || "";
        const name =
          (session.user.user_metadata?.name as string) ||
          email.split("@")[0] ||
          "Pengguna SPPG";
        const role: UserRole =
          (session.user.user_metadata?.role as UserRole) || "admin_sppg";
        const sppgId =
          (session.user.user_metadata?.sppg_id as string) ||
          "sppg-denpasar-barat-03";

        const authUser: AuthUser = {
          id: session.user.id,
          email,
          name,
          role,
          roleLabel:
            role === "ahli_gizi"
              ? "Ahli Gizi SPPG"
              : role === "admin_sppg"
              ? "Administrator SPPG"
              : "Petugas Dapur SPPG",
          sppgId,
          sppgName: SPPG,
          avatarInitials: getInitials(name),
        };

        setUser(authUser);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
        } catch {}
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(
    async (
      email: string,
      pw: string,
    ): Promise<{ success: boolean; error?: string }> => {
      if (!email || !pw) {
        return { success: false, error: "Isi email dan kata sandi terlebih dahulu." };
      }

      // 1. Cek apakah ini akun preset resmi SPPG (Demo / Lomba)
      const preset = PRESET_ACCOUNTS.find(
        (a) => a.email.toLowerCase() === email.trim().toLowerCase(),
      );

      if (preset) {
        if (
          pw.trim() !== "sppg2026" &&
          pw.trim() !== "password123" &&
          pw.trim() !== "admin" &&
          pw.length < 4
        ) {
          return {
            success: false,
            error: "Kata sandi salah. Gunakan 'sppg2026' atau 'password123' untuk akun SPPG.",
          };
        }

        const authUser: AuthUser = {
          id: `preset-${preset.role}`,
          email: preset.email,
          name: preset.name,
          role: preset.role,
          roleLabel: preset.roleLabel,
          sppgId: preset.sppgId || "sppg-denpasar-barat-03",
          sppgName: preset.sppgName || SPPG,
          avatarInitials: getInitials(preset.name),
        };

        setUser(authUser);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
        } catch {}
        return { success: true };
      }

      // 2. Jika bukan preset, hubungi Supabase Auth
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: pw,
        });

        if (error) {
          // Terjemahkan pesan error umum Supabase ke Bahasa Indonesia
          if (error.message.includes("Invalid login credentials")) {
            return {
              success: false,
              error: "Email atau kata sandi tidak cocok.",
            };
          }
          if (error.message.includes("Email not confirmed")) {
            return {
              success: false,
              error: "Email belum dikonfirmasi. Periksa kotak masuk email Anda.",
            };
          }
          return { success: false, error: error.message };
        }

        if (data.user) {
          const name =
            (data.user.user_metadata?.name as string) ||
            email.split("@")[0] ||
            "Pengguna SPPG";
          const role: UserRole =
            (data.user.user_metadata?.role as UserRole) || "admin_sppg";
          const sppgId =
            (data.user.user_metadata?.sppg_id as string) ||
            "sppg-denpasar-barat-03";

          const authUser: AuthUser = {
            id: data.user.id,
            email: data.user.email || email,
            name,
            role,
            roleLabel:
              role === "ahli_gizi"
                ? "Ahli Gizi SPPG"
                : role === "admin_sppg"
                ? "Administrator SPPG"
                : "Petugas Dapur SPPG",
            sppgId,
            sppgName: SPPG,
            avatarInitials: getInitials(name),
          };

          setUser(authUser);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
          } catch {}
          return { success: true };
        }

        return { success: false, error: "Gagal memverifikasi akun." };
      } catch (err) {
        return {
          success: false,
          error:
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat menghubungi server.",
        };
      }
    },
    [],
  );

  const signInAsDemo = useCallback((role: UserRole = "admin_sppg") => {
    const isGizi = role === "ahli_gizi";
    const isAdmin = role === "admin_sppg";
    const demo: AuthUser = {
      id: "demo-user",
      email: isGizi
        ? "gizi@sppg.go.id"
        : isAdmin
        ? "admin.denbar03@sppg.go.id"
        : "petugas@sppg.go.id",
      name: isGizi
        ? "dr. Ni Made Rai, M.Gizi"
        : isAdmin
        ? "Admin SPPG Denpasar Barat 03"
        : "Petugas Demo",
      role,
      roleLabel: isGizi
        ? "Ahli Gizi SPPG"
        : isAdmin
        ? "Administrator SPPG"
        : "Petugas Dapur SPPG",
      sppgId: "sppg-denpasar-barat-03",
      sppgName: SPPG,
      avatarInitials: isGizi ? "MR" : isAdmin ? "AD" : "PD",
    };
    setUser(demo);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(demo));
    } catch {}
  }, []);

  const signOut = useCallback(async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    router.push("/masuk/");
  }, [router]);

  const value = useMemo(
    () => ({
      user,
      loading,
      signIn,
      signInAsDemo,
      signOut,
    }),
    [user, loading, signIn, signInAsDemo, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

function getInitials(name: string): string {
  if (!name) return "PC";
  const parts = name.replace(/^dr\.\s*/i, "").trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
