export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      sppg: {
        Row: {
          id: string;
          nama: string;
          kota: string;
          alamat: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          nama: string;
          kota: string;
          alamat?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          nama?: string;
          kota?: string;
          alamat?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      sekolah: {
        Row: {
          id: string;
          sppg_id: string;
          nama: string;
          jenjang: string;
          jumlah_penerima: number;
          bias: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          sppg_id: string;
          nama: string;
          jenjang: string;
          jumlah_penerima?: number;
          bias?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sppg_id?: string;
          nama?: string;
          jenjang?: string;
          jumlah_penerima?: number;
          bias?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sekolah_sppg_id_fkey";
            columns: ["sppg_id"];
            isOneToOne: false;
            referencedRelation: "sppg";
            referencedColumns: ["id"];
          },
        ];
      };
      komponen_menu: {
        Row: {
          id: string;
          nama: string;
          slot: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          gramasi_g: number;
          porsi_label: string | null;
          energi_kkal_100g: number;
          protein_g_100g: number;
          base_waste_pct: number;
          saran_default: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          nama: string;
          slot: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          gramasi_g: number;
          porsi_label?: string | null;
          energi_kkal_100g: number;
          protein_g_100g: number;
          base_waste_pct?: number;
          saran_default?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          nama?: string;
          slot?: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          gramasi_g?: number;
          porsi_label?: string | null;
          energi_kkal_100g?: number;
          protein_g_100g?: number;
          base_waste_pct?: number;
          saran_default?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      menu_harian: {
        Row: {
          id: string;
          sppg_id: string;
          tanggal: string;
          posisi_sekat: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          komponen_menu_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          sppg_id: string;
          tanggal: string;
          posisi_sekat: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          komponen_menu_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          sppg_id?: string;
          tanggal?: string;
          posisi_sekat?: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          komponen_menu_id?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "menu_harian_komponen_menu_id_fkey";
            columns: ["komponen_menu_id"];
            isOneToOne: false;
            referencedRelation: "komponen_menu";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "menu_harian_sppg_id_fkey";
            columns: ["sppg_id"];
            isOneToOne: false;
            referencedRelation: "sppg";
            referencedColumns: ["id"];
          },
        ];
      };
      scan: {
        Row: {
          id: string;
          sppg_id: string | null;
          sekolah_id: string;
          tanggal: string;
          diambil_pada: string;
          foto_url: string | null;
          confidence: "Tinggi" | "Sedang" | "Rendah";
          dikoreksi: boolean;
          image_quality: "ok" | "buruk";
          status: "draft" | "confirmed";
          catatan: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          sppg_id?: string | null;
          sekolah_id: string;
          tanggal: string;
          diambil_pada: string;
          foto_url?: string | null;
          confidence?: "Tinggi" | "Sedang" | "Rendah";
          dikoreksi?: boolean;
          image_quality?: "ok" | "buruk";
          status?: "draft" | "confirmed";
          catatan?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          sppg_id?: string | null;
          sekolah_id?: string;
          tanggal?: string;
          diambil_pada?: string;
          foto_url?: string | null;
          confidence?: "Tinggi" | "Sedang" | "Rendah";
          dikoreksi?: boolean;
          image_quality?: "ok" | "buruk";
          status?: "draft" | "confirmed";
          catatan?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "scan_sekolah_id_fkey";
            columns: ["sekolah_id"];
            isOneToOne: false;
            referencedRelation: "sekolah";
            referencedColumns: ["id"];
          },
        ];
      };
      hasil_sekat: {
        Row: {
          id: string;
          scan_id: string;
          komponen_menu_id: string;
          slot: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          persen_ai: number;
          persen_final: number;
          gram_sisa: number;
          kkal_hilang: number;
          protein_hilang: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          scan_id: string;
          komponen_menu_id: string;
          slot: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          persen_ai: number;
          persen_final: number;
          gram_sisa: number;
          kkal_hilang: number;
          protein_hilang: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          scan_id?: string;
          komponen_menu_id?: string;
          slot?: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
          persen_ai?: number;
          persen_final?: number;
          gram_sisa?: number;
          kkal_hilang?: number;
          protein_hilang?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hasil_sekat_komponen_menu_id_fkey";
            columns: ["komponen_menu_id"];
            isOneToOne: false;
            referencedRelation: "komponen_menu";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hasil_sekat_scan_id_fkey";
            columns: ["scan_id"];
            isOneToOne: false;
            referencedRelation: "scan";
            referencedColumns: ["id"];
          },
        ];
      };
      daya_terima: {
        Row: {
          id: string;
          tanggal: string;
          sekolah_id: string;
          komponen_menu_id: string;
          avg_skor: number;
          jumlah_jawaban: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          tanggal: string;
          sekolah_id: string;
          komponen_menu_id: string;
          avg_skor: number;
          jumlah_jawaban?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          tanggal?: string;
          sekolah_id?: string;
          komponen_menu_id?: string;
          avg_skor?: number;
          jumlah_jawaban?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "daya_terima_komponen_menu_id_fkey";
            columns: ["komponen_menu_id"];
            isOneToOne: false;
            referencedRelation: "komponen_menu";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "daya_terima_sekolah_id_fkey";
            columns: ["sekolah_id"];
            isOneToOne: false;
            referencedRelation: "sekolah";
            referencedColumns: ["id"];
          },
        ];
      };
      saran_menu: {
        Row: {
          id: string;
          komponen_menu_id: string;
          isi: string;
          status: "baru" | "dicoba" | "diterapkan";
          dibuat_pada: string;
        };
        Insert: {
          id?: string;
          komponen_menu_id: string;
          isi: string;
          status?: "baru" | "dicoba" | "diterapkan";
          dibuat_pada?: string;
        };
        Update: {
          id?: string;
          komponen_menu_id?: string;
          isi?: string;
          status?: "baru" | "dicoba" | "diterapkan";
          dibuat_pada?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      slot_type: "pokok" | "hewani" | "nabati" | "sayur" | "buah";
      confidence_level: "Tinggi" | "Sedang" | "Rendah";
      image_quality_type: "ok" | "buruk";
      scan_status_type: "draft" | "confirmed";
      saran_status_type: "baru" | "dicoba" | "diterapkan";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
