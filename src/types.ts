export type SignatureTint = 'original' | 'black' | 'blue';
export type StampTint = 'original' | 'purple' | 'blue';
export type SignatureSlotKey = 'kepsek' | 'stempel' | 'guru';
export type ViewSection = 'generator' | 'dokumen' | 'profil' | 'arsip';

export interface SignaturePosition {
  scale: number;
  offsetX: number;
  offsetY: number;
  opacity?: number;
}

export interface SignatureAssetsState {
  autoRemoveBg: boolean;
  kepsekDataUrl: string;
  kepsekRawUrl: string;
  kepsekTint: SignatureTint;
  stempelDataUrl: string;
  stempelRawUrl: string;
  stempelTint: StampTint;
  stempelThreshold: number;
  guruDataUrl: string;
  guruRawUrl: string;
  guruTint: SignatureTint;
  kepsekPos: SignaturePosition;
  stempelPos: SignaturePosition;
  guruPos: SignaturePosition;
}

export interface TeacherProfile {
  uid: string;
  displayName: string;
  email: string;
  nip: string;
  jabatan: string;
  schoolName: string;
  npsn: string;
  schoolAddress: string;
  city: string;
  principalName: string;
  principalNip: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  photoUrl: string;
  role: 'teacher' | 'admin';
}

export interface PertemuanDeepLearning {
  nomor: number;
  judul: string;
  durasi: string;
  tujuanKhusus: string;
  pendahuluan: string[];
  intiMemahami: string[];
  intiMengaplikasikan: string[];
  intiRefleksi: string[];
  penutup: string[];
}

export interface ModulAjarContent {
  identitas: {
    profilPelajarPancasila: string[];
    profilRahmatanLilAlamin: string[];
    dimensiProfilLulusanDetail: Array<{
      dimensi: string;
      deskripsi: string;
    }>;
    modelPembelajaran: string;
    targetPesertaDidik?: string;
    kompetensiAwal?: string;
    saranaPrasarana?: string[];
  };
  desainPembelajaran: {
    capaianPembelajaran: string;
    tujuanPembelajaran: string[];
    alurTujuanPembelajaran: Array<{
      tahap: string;
      deskripsi: string;
    }>;
    pemahamanBermakna: string;
    pertanyaanPemantik: string[];
    kemitraanLingkungan: string;
    pemanfaatanDigital: string;
  };
  pengalamanBelajar: {
    pertemuan: PertemuanDeepLearning[];
  };
  asesmenPembelajaran: {
    diagnostik: string;
    formatif: string;
    sumatif: string;
  };
  penutupModul: {
    glosarium: Array<{
      istilah: string;
      penjelasan: string;
    }>;
    daftarPustaka: string[];
    catatanPengesahan: string;
  };
  lampiran1Diagnostik: {
    pengantar: string;
    nonKognitif: string[];
    kognitif: string[];
    tindakLanjutDiferensiasi: string;
  };
  lampiran2ObservasiSikap: {
    pengantar: string;
    aspek: Array<{
      nama: string;
      indikator: string;
      sangatBaik: string;
      baik: string;
      cukup: string;
      bimbingan: string;
    }>;
    keteranganJurnal: string;
  };
  lampiran3Formatif: {
    pengantar: string;
    kriteria: Array<{
      nama: string;
      sangatBaik: string;
      baik: string;
      cukup: string;
      perluBimbingan: string;
    }>;
    panduanPenskoran: string;
  };
  lampiran4Sumatif: {
    pengantar: string;
    kisiKisi: Array<{
      no: number;
      indikator: string;
      levelKognitif: string;
      bentukNomor: string;
    }>;
    pilihanGanda: Array<{
      soal: string;
      opsi: string[];
      kunci: string;
    }>;
    uraianHots: Array<{
      soal: string;
      skorMaks: number;
      pedoman: string;
    }>;
    rumusPengolahan: string;
  };
  lampiran5Refleksi: {
    pengantar: string;
    refleksiMurid: string[];
    refleksiGuru: string[];
    umpanBalikTeman: string[];
    catatanPerbaikanGuru: string;
  };
  lampiran6Materi: {
    subJudul: string;
    dalilJudul: string;
    dalilArab: string;
    dalilLatin: string;
    dalilArti: string;
    uraianMateri: string[];
    kaidahKunci: string[];
    implementasiSehariHari: string[];
    intisari: string;
  };
  lampiran7Media: {
    pengantar: string;
    tabelMedia: Array<{
      nama: string;
      jenis: string;
      kegunaan: string;
      sumber: string;
    }>;
    skenarioTpack: Array<{
      tahap: string;
      langkah: string;
    }>;
    panduanAman: string;
    ringkasanTeknologi: {
      pendampinganAktif: string;
      keseimbanganLayar: string;
      cadanganLuring: string;
    };
  };
  lampiran8Lkpd: {
    judul: string;
    pengantar: string;
    petunjuk: string[];
    aktivitas1Judul: string;
    aktivitas1Instruksi: string;
    aktivitas1Item: string[];
    aktivitas1Catatan: string;
    aktivitas2Judul: string;
    aktivitas2Instruksi: string;
    aktivitas2Kasus: string[];
    aktivitas2Catatan: string;
    rubrikLkpd: string;
  };
  lampiran9PengayaanRemedial: {
    pengantar: string;
    pengayaanSasaran: string;
    pengayaanTujuan: string;
    pengayaanKegiatan: string[];
    pengayaanCatatan: string;
    remedialSasaran: string;
    remedialTujuan: string;
    remedialKegiatan: string[];
    remedialCatatan: string;
    prosedurKetuntasan: string;
  };
  daftarSiswa?: Array<{
    no: number;
    nama: string;
    jk: string;
  }>;
}

export interface ModuleMetadataInput {
  subject: string;
  fase: 'Fase A' | 'Fase B' | 'Fase C';
  kelas: string;
  semester: 'Ganjil' | 'Genap';
  academicYear: string;
  topic: string;
  learningModel: string;
  duration: string;
  pertemuanMode?: '1' | '2' | '3' | '1-3';
  pertemuanNumbers?: number[];
  selectedValues: string[];
  notes: string;
}

export interface SavedModuleRecord {
  id: string;
  ownerId: string;
  authorName: string;
  schoolName: string;
  subject: string;
  fase: 'Fase A' | 'Fase B' | 'Fase C';
  kelas: string;
  semester: 'Ganjil' | 'Genap';
  academicYear: string;
  topic: string;
  learningModel: string;
  duration: string;
  status: 'draft' | 'final';
  modulData: ModulAjarContent;
  createdAt?: string;
  updatedAt?: string;
}
