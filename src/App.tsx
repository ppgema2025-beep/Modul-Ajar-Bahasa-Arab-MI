import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  auth,
  deleteModuleFromCloud,
  fetchSignatureAssets,
  fetchTeacherProfile,
  listAllTeachersForAdmin,
  listTeacherModules,
  saveModuleToCloud,
  saveSignatureAssets,
  saveTeacherProfile,
  signInTeacherWithGoogle,
  signOutTeacher,
  toggleModuleStatusInCloud,
  updateTeacherRoleByAdmin,
} from './firebase';
import { SAMPLE_MODULE } from './data/sampleModule';
import type {
  ModuleMetadataInput,
  SavedModuleRecord,
  SignatureAssetsState,
  TeacherProfile,
  ViewSection,
} from './types';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ModuleGeneratorForm } from './components/ModuleGeneratorForm';
import { DocumentViewer } from './components/DocumentViewer';
import { TeacherProfilePanel } from './components/TeacherProfilePanel';
import { ModuleArchivePanel } from './components/ModuleArchivePanel';
import { QuickSignatureModal } from './components/QuickSignatureModal';

const DEFAULT_PROFILE: TeacherProfile = {
  uid: 'local_preview',
  displayName: 'Ahmad Fauzi, S.Pd.I.',
  email: '',
  nip: '198705122019031004',
  jabatan: 'Guru Bahasa Arab MI',
  schoolName: 'MI Negeri 01 Harapan Bangsa',
  npsn: '60714512',
  schoolAddress: 'Jl. Pendidikan No. 14, Kec. Sukamaju',
  city: 'Bandung',
  principalName: 'Hj. Siti Aminah, S.Pd., M.Pd.',
  principalNip: '197503032005022002',
  academicYear: '2026/2027',
  semester: 'Ganjil',
  photoUrl: '/assets/aistudio/WhatsApp_Image_2026-11-06_at_14.02.52_13a10164_13a10164.jpeg',
  role: 'teacher',
};

const DEFAULT_ASSETS: SignatureAssetsState = {
  autoRemoveBg: true,
  kepsekDataUrl: '',
  kepsekRawUrl: '',
  kepsekTint: 'original',
  stempelDataUrl: '',
  stempelRawUrl: '',
  stempelTint: 'original',
  stempelThreshold: 215,
  guruDataUrl: '',
  guruRawUrl: '',
  guruTint: 'original',
  kepsekPos: { scale: 100, offsetX: 0, offsetY: 0 },
  stempelPos: { scale: 100, offsetX: 0, offsetY: 0, opacity: 0.88 },
  guruPos: { scale: 100, offsetX: 0, offsetY: 0 },
};

const LOCAL_ASSETS_KEY = 'pai_modul_signature_assets_v1';
const LOCAL_PROFILE_KEY = 'pai_modul_teacher_profile_v1';

function loadLocalProfile(): TeacherProfile {
  try {
    const raw = localStorage.getItem(LOCAL_PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function loadLocalAssets(): SignatureAssetsState {
  try {
    const raw = localStorage.getItem(LOCAL_ASSETS_KEY);
    if (!raw) return DEFAULT_ASSETS;
    return { ...DEFAULT_ASSETS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_ASSETS;
  }
}

function MainApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeView, setActiveView] = useState<ViewSection>('generator');
  const [signatureModalOpen, setSignatureModalOpen] = useState(false);

  const [profile, setProfile] = useState<TeacherProfile>(loadLocalProfile);
  const [assets, setAssets] = useState<SignatureAssetsState>(loadLocalAssets);
  const [activeModule, setActiveModule] = useState<SavedModuleRecord>(SAMPLE_MODULE);
  const [archiveModules, setArchiveModules] = useState<SavedModuleRecord[]>([]);
  const [teachersList, setTeachersList] = useState<TeacherProfile[]>([]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingModule, setIsSavingModule] = useState(false);
  const [isLoadingArchive, setIsLoadingArchive] = useState(false);

  const isAdminUser =
    profile.role === 'admin' || user?.email === 'ppgema2025@gmail.com';

  const loadCloudData = useCallback(async (currentUser: User) => {
    setIsLoadingArchive(true);
    try {
      const [cloudProfile, cloudAssets] = await Promise.all([
        fetchTeacherProfile(currentUser.uid),
        fetchSignatureAssets(currentUser.uid),
      ]);

      const mergedProfile: TeacherProfile = cloudProfile
        ? cloudProfile
        : {
            ...loadLocalProfile(),
            uid: currentUser.uid,
            displayName: currentUser.displayName || loadLocalProfile().displayName,
            email: currentUser.email || '',
          };

      setProfile(mergedProfile);

      if (cloudAssets) {
        setAssets((prev) => ({ ...prev, ...cloudAssets }));
      }

      const adminFlag =
        mergedProfile.role === 'admin' || currentUser.email === 'ppgema2025@gmail.com';
      const [list, allTeachers] = await Promise.all([
        listTeacherModules(currentUser.uid, adminFlag),
        adminFlag ? listAllTeachersForAdmin() : Promise.resolve([]),
      ]);
      setArchiveModules(list);
      setTeachersList(allTeachers);
    } finally {
      setIsLoadingArchive(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        loadCloudData(firebaseUser);
      } else {
        setArchiveModules([]);
        setTeachersList([]);
      }
    });
    return unsubscribe;
  }, [loadCloudData]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_ASSETS_KEY,
        JSON.stringify({
          ...assets,
          kepsekRawUrl: assets.kepsekDataUrl,
          stempelRawUrl: assets.stempelDataUrl,
          guruRawUrl: assets.guruDataUrl,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [assets]);

  const handleSignIn = async () => {
    await signInTeacherWithGoogle();
  };

  const handleSignOut = async () => {
    await signOutTeacher();
    setProfile((prev) => ({ ...prev, uid: 'local_preview', role: 'teacher' }));
  };

  const handleSaveProfileAndAssets = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }
    setIsSavingProfile(true);
    try {
      const targetProfile: TeacherProfile = {
        ...profile,
        uid: user.uid,
        email: profile.email || user.email || '',
      };
      await saveTeacherProfile(targetProfile);
      await saveSignatureAssets(user.uid, targetProfile, assets);
      setProfile(targetProfile);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleGenerateModule = async (input: ModuleMetadataInput) => {
    setIsGenerating(true);
    setGenError(null);
    try {
      const response = await fetch('/api/generate-module', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...input,
          schoolName: profile.schoolName,
        }),
      });
      const json = await response.json();
      if (!response.ok || !json.data) {
        throw new Error(json.error || 'Gagal menyusun Modul Ajar.');
      }

      const generatedRecord: SavedModuleRecord = {
        id: `draft_${Date.now()}`,
        ownerId: user?.uid || 'local_preview',
        authorName: profile.displayName,
        schoolName: profile.schoolName,
        subject: input.subject,
        fase: input.fase,
        kelas: input.kelas,
        semester: input.semester,
        academicYear: input.academicYear,
        topic: input.topic,
        learningModel: input.learningModel,
        duration: input.duration,
        status: 'draft',
        modulData: json.data,
      };
      setActiveModule(generatedRecord);
      setActiveView('dokumen');
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi server.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveActiveModuleToCloud = async () => {
    if (!user) {
      await handleSignIn();
      return;
    }
    setIsSavingModule(true);
    try {
      const isExistingCloudId =
        !activeModule.id.startsWith('sample_') && !activeModule.id.startsWith('draft_');
      const savedId = await saveModuleToCloud(
        {
          ownerId: user.uid,
          authorName: profile.displayName || activeModule.authorName,
          schoolName: profile.schoolName || activeModule.schoolName,
          subject: activeModule.subject,
          fase: activeModule.fase,
          kelas: activeModule.kelas,
          semester: activeModule.semester,
          academicYear: activeModule.academicYear,
          topic: activeModule.topic,
          learningModel: activeModule.learningModel,
          duration: activeModule.duration,
          status: activeModule.status,
          modulData: activeModule.modulData,
        },
        isExistingCloudId ? activeModule.id : undefined
      );
      setActiveModule((prev) => ({ ...prev, id: savedId, ownerId: user.uid }));
      const updatedList = await listTeacherModules(user.uid, isAdminUser);
      setArchiveModules(updatedList);
    } finally {
      setIsSavingModule(false);
    }
  };

  const handleToggleArchiveStatus = async (mod: SavedModuleRecord) => {
    if (!user) return;
    const nextStatus = mod.status === 'final' ? 'draft' : 'final';
    await toggleModuleStatusInCloud(mod.id, nextStatus);
    setArchiveModules((prev) =>
      prev.map((item) => (item.id === mod.id ? { ...item, status: nextStatus } : item))
    );
    if (activeModule.id === mod.id) {
      setActiveModule((prev) => ({ ...prev, status: nextStatus }));
    }
  };

  const handleDeleteArchiveModule = async (mod: SavedModuleRecord) => {
    if (!user) return;
    await deleteModuleFromCloud(mod.id);
    setArchiveModules((prev) => prev.filter((item) => item.id !== mod.id));
  };

  const handleToggleTeacherRole = async (target: TeacherProfile) => {
    if (!isAdminUser) return;
    const nextRole = target.role === 'admin' ? 'teacher' : 'admin';
    await updateTeacherRoleByAdmin(target.uid, nextRole);
    setTeachersList((prev) =>
      prev.map((item) => (item.uid === target.uid ? { ...item, role: nextRole } : item))
    );
  };

  const navItems: Array<{ id: ViewSection; label: string }> = [
    { id: 'generator', label: 'Generator' },
    { id: 'dokumen', label: 'Dokumen & Lampiran' },
    { id: 'profil', label: 'TTD & Profil' },
    { id: 'arsip', label: 'Arsip Terpusat' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7F5] text-slate-800">
      {/* Three-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('generator');
            }}
            className="font-cinzel text-base sm:text-lg font-bold tracking-tight text-[#0B5D44] whitespace-nowrap shrink-0"
          >
            Modul Bahasa Arab MI
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {navItems.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'text-[#0B5D44] border-[#0B5D44] font-semibold'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            {!authReady ? (
              <span className="text-xs text-slate-400">Memuat...</span>
            ) : user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Keluar ({user.displayName?.split(' ')[0] || 'Guru'})
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B5D44] hover:bg-emerald-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Masuk Guru
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Strip */}
        <div className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                  active ? 'bg-[#0B5D44] text-white' : 'bg-slate-100 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeView === 'generator' && (
          <ModuleGeneratorForm
            profile={profile}
            activeTopic={activeModule.topic}
            isGenerating={isGenerating}
            errorMessage={genError}
            onGenerate={handleGenerateModule}
            onOpenDocument={() => setActiveView('dokumen')}
          />
        )}

        {activeView === 'dokumen' && (
          <DocumentViewer
            record={activeModule}
            profile={profile}
            assets={assets}
            isSaving={isSavingModule}
            isSignedIn={Boolean(user)}
            onUpdateRecord={setActiveModule}
            onSaveToCloud={handleSaveActiveModuleToCloud}
            onOpenSignatureModal={() => setSignatureModalOpen(true)}
          />
        )}

        {activeView === 'profil' && (
          <TeacherProfilePanel
            profile={profile}
            assets={assets}
            isSignedIn={Boolean(user)}
            isSaving={isSavingProfile}
            onProfileChange={setProfile}
            onAssetsChange={setAssets}
            onSaveAll={handleSaveProfileAndAssets}
            onSignIn={handleSignIn}
          />
        )}

        {activeView === 'arsip' && (
          <ModuleArchivePanel
            modules={archiveModules}
            teachers={teachersList}
            isAdmin={isAdminUser}
            isSignedIn={Boolean(user)}
            isLoading={isLoadingArchive}
            onSignIn={handleSignIn}
            onOpenModule={(mod) => {
              setActiveModule(mod);
              setActiveView('dokumen');
            }}
            onToggleStatus={handleToggleArchiveStatus}
            onDeleteModule={handleDeleteArchiveModule}
            onToggleTeacherRole={handleToggleTeacherRole}
          />
        )}
      </main>

      <QuickSignatureModal
        isOpen={signatureModalOpen}
        profile={profile}
        assets={assets}
        isSaving={isSavingProfile}
        onProfileChange={setProfile}
        onAssetsChange={setAssets}
        onSaveAndClose={async () => {
          await handleSaveProfileAndAssets();
          setSignatureModalOpen(false);
        }}
        onClose={() => setSignatureModalOpen(false)}
      />

      <footer className="no-print border-t border-slate-200 bg-white py-4 px-6 text-center text-xs text-slate-500">
        Modul Ajar & LKPD Bahasa Arab MI — Kurikulum Merdeka (KMA 347) · Penyimpanan Terpusat & Pengesahan Digital
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
