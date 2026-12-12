import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type {
  ModulAjarContent,
  SavedModuleRecord,
  SignatureAssetsState,
  TeacherProfile,
} from './types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

export async function signInTeacherWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutTeacher(): Promise<void> {
  await signOut(auth);
}

function clampStr(val: string | undefined, max: number, fallback = ''): string {
  const s = (val ?? fallback).trim();
  return s.length > max ? s.slice(0, max) : s;
}

function clampNum(val: number | undefined, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

export async function fetchTeacherProfile(uid: string): Promise<TeacherProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid || uid,
      displayName: d.displayName || '',
      email: d.email || '',
      nip: d.nip || '',
      jabatan: d.jabatan || 'Guru Bahasa Arab MI',
      schoolName: d.schoolName || '',
      npsn: d.npsn || '',
      schoolAddress: d.schoolAddress || '',
      city: d.city || '',
      principalName: d.principalName || '',
      principalNip: d.principalNip || '',
      academicYear: d.academicYear || '2026/2027',
      semester: d.semester === 'Genap' ? 'Genap' : 'Ganjil',
      photoUrl: d.photoUrl || '',
      role: d.role === 'admin' ? 'admin' : 'teacher',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveTeacherProfile(profile: TeacherProfile): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid || uid !== profile.uid) {
    throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
  }
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const existingSnap = await getDoc(ref);
    const payload = {
      uid,
      displayName: clampStr(profile.displayName, 120, 'Guru Bahasa Arab'),
      email: clampStr(profile.email || auth.currentUser?.email || '', 180),
      nip: clampStr(profile.nip, 40),
      jabatan: clampStr(profile.jabatan, 120, 'Guru Bahasa Arab MI'),
      schoolName: clampStr(profile.schoolName, 160),
      npsn: clampStr(profile.npsn, 30),
      schoolAddress: clampStr(profile.schoolAddress, 240),
      city: clampStr(profile.city, 100),
      principalName: clampStr(profile.principalName, 120),
      principalNip: clampStr(profile.principalNip, 40),
      academicYear: clampStr(profile.academicYear, 30, '2026/2027'),
      semester: profile.semester === 'Genap' ? 'Genap' : 'Ganjil',
      photoUrl: clampStr(profile.photoUrl, 500),
      updatedAt: serverTimestamp(),
    };

    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ...payload,
        role: 'teacher',
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchSignatureAssets(uid: string): Promise<Partial<SignatureAssetsState> | null> {
  const path = `users/${uid}/signatureAssets/default`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'signatureAssets', 'default'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      autoRemoveBg: Boolean(d.autoRemoveBg),
      kepsekDataUrl: d.kepsekDataUrl || '',
      kepsekRawUrl: d.kepsekDataUrl || '',
      kepsekTint: d.kepsekTint || 'original',
      stempelDataUrl: d.stempelDataUrl || '',
      stempelRawUrl: d.stempelDataUrl || '',
      stempelTint: d.stempelTint || 'original',
      stempelThreshold: typeof d.stempelThreshold === 'number' ? d.stempelThreshold : 215,
      guruDataUrl: d.guruDataUrl || '',
      guruRawUrl: d.guruDataUrl || '',
      guruTint: d.guruTint || 'original',
      kepsekPos: d.kepsekPos || { scale: 100, offsetX: 0, offsetY: 0 },
      stempelPos: d.stempelPos || { scale: 100, offsetX: 0, offsetY: 0, opacity: 0.88 },
      guruPos: d.guruPos || { scale: 100, offsetX: 0, offsetY: 0 },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSignatureAssets(
  uid: string,
  profile: TeacherProfile,
  assets: SignatureAssetsState
): Promise<void> {
  const path = `users/${uid}/signatureAssets/default`;
  try {
    // Ensure parent user document exists (Master Gate requirement)
    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
      await saveTeacherProfile(profile);
    }

    const assetRef = doc(db, 'users', uid, 'signatureAssets', 'default');
    const existingSnap = await getDoc(assetRef);

    const payload = {
      ownerId: uid,
      autoRemoveBg: Boolean(assets.autoRemoveBg),
      kepsekDataUrl: clampStr(assets.kepsekDataUrl, 160000),
      kepsekTint: assets.kepsekTint,
      stempelDataUrl: clampStr(assets.stempelDataUrl, 160000),
      stempelTint: assets.stempelTint,
      stempelThreshold: clampNum(assets.stempelThreshold, 50, 250, 215),
      guruDataUrl: clampStr(assets.guruDataUrl, 160000),
      guruTint: assets.guruTint,
      kepsekPos: {
        scale: clampNum(assets.kepsekPos.scale, 40, 200, 100),
        offsetX: clampNum(assets.kepsekPos.offsetX, -120, 120, 0),
        offsetY: clampNum(assets.kepsekPos.offsetY, -120, 120, 0),
      },
      stempelPos: {
        scale: clampNum(assets.stempelPos.scale, 40, 200, 100),
        offsetX: clampNum(assets.stempelPos.offsetX, -120, 120, 0),
        offsetY: clampNum(assets.stempelPos.offsetY, -120, 120, 0),
        opacity: clampNum(assets.stempelPos.opacity, 0.2, 1.0, 0.88),
      },
      guruPos: {
        scale: clampNum(assets.guruPos.scale, 40, 200, 100),
        offsetX: clampNum(assets.guruPos.offsetX, -120, 120, 0),
        offsetY: clampNum(assets.guruPos.offsetY, -120, 120, 0),
      },
      updatedAt: serverTimestamp(),
    };

    if (!existingSnap.exists()) {
      await setDoc(assetRef, {
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(assetRef, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listTeacherModules(uid: string, isAdminUser = false): Promise<SavedModuleRecord[]> {
  const path = 'modules';
  try {
    const q = isAdminUser
      ? query(collection(db, 'modules'), orderBy('updatedAt', 'desc'), limit(50))
      : query(
          collection(db, 'modules'),
          where('ownerId', '==', uid),
          orderBy('updatedAt', 'desc'),
          limit(50)
        );
    const snap = await getDocs(q);
    return snap.docs.map((docItem) => {
      const d = docItem.data();
      return {
        id: docItem.id,
        ownerId: d.ownerId,
        authorName: d.authorName || '',
        schoolName: d.schoolName || '',
        subject: d.subject || '',
        fase: d.fase || 'Fase B',
        kelas: d.kelas || '',
        semester: d.semester || 'Ganjil',
        academicYear: d.academicYear || '',
        topic: d.topic || '',
        learningModel: d.learningModel || '',
        duration: d.duration || '',
        status: d.status === 'final' ? 'final' : 'draft',
        modulData: d.modulData as ModulAjarContent,
        createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : undefined,
        updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveModuleToCloud(
  record: Omit<SavedModuleRecord, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Silakan masuk dengan akun Google untuk menyimpan ke arsip terpusat.');
  }
  const docId =
    existingId && /^[a-zA-Z0-9_-]{1,128}$/.test(existingId)
      ? existingId
      : `mod_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `modules/${docId}`;

  try {
    const ref = doc(db, 'modules', docId);
    const existingSnap = await getDoc(ref);
    const basePayload = {
      ownerId: uid,
      authorName: clampStr(record.authorName, 120, 'Guru Bahasa Arab'),
      schoolName: clampStr(record.schoolName, 160),
      subject: clampStr(record.subject, 100, 'Bahasa Arab (MI)'),
      fase: record.fase,
      kelas: clampStr(record.kelas, 30, 'Kelas 4'),
      semester: record.semester === 'Genap' ? 'Genap' : 'Ganjil',
      academicYear: clampStr(record.academicYear, 30, '2026/2027'),
      topic: clampStr(record.topic, 200),
      learningModel: clampStr(record.learningModel, 100),
      duration: clampStr(record.duration, 60),
      status: record.status === 'final' ? 'final' : 'draft',
      modulData: record.modulData,
      updatedAt: serverTimestamp(),
    };

    if (!existingSnap.exists()) {
      await setDoc(ref, {
        ...basePayload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, basePayload);
    }
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleModuleStatusInCloud(
  moduleId: string,
  nextStatus: 'draft' | 'final'
): Promise<void> {
  const path = `modules/${moduleId}`;
  try {
    await updateDoc(doc(db, 'modules', moduleId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteModuleFromCloud(moduleId: string): Promise<void> {
  const path = `modules/${moduleId}`;
  try {
    await deleteDoc(doc(db, 'modules', moduleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listAllTeachersForAdmin(): Promise<TeacherProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), orderBy('updatedAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((dItem) => {
      const d = dItem.data();
      return {
        uid: d.uid || dItem.id,
        displayName: d.displayName || '',
        email: d.email || '',
        nip: d.nip || '',
        jabatan: d.jabatan || 'Guru Bahasa Arab MI',
        schoolName: d.schoolName || '',
        npsn: d.npsn || '',
        schoolAddress: d.schoolAddress || '',
        city: d.city || '',
        principalName: d.principalName || '',
        principalNip: d.principalNip || '',
        academicYear: d.academicYear || '2026/2027',
        semester: d.semester === 'Genap' ? 'Genap' : 'Ganjil',
        photoUrl: d.photoUrl || '',
        role: d.role === 'admin' ? 'admin' : 'teacher',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateTeacherRoleByAdmin(
  targetUid: string,
  nextRole: 'teacher' | 'admin'
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role: nextRole,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

