import { useState, useEffect } from 'react';
import { X, ShoppingBag, Upload, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ALL_SKILLS } from '../data/catalog';
import type { RoleMode } from '../types';

interface AuthModalProps {
  open: boolean;
  initialMode: 'login' | 'register';
  initialRole: RoleMode;
  needsContributorFormOnly?: boolean;
  isSignedIn: boolean;
  userDisplayName?: string;
  loading: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onGoogleAuth: (role: RoleMode) => Promise<void>;
  onCompleteContributorProfile: (payload: {
    studioName: string;
    specialty: string;
    bio: string;
    skills: string[];
  }) => Promise<void>;
}

export function AuthModal({
  open,
  initialMode,
  initialRole,
  needsContributorFormOnly = false,
  isSignedIn,
  userDisplayName = '',
  loading,
  errorMessage,
  onClose,
  onGoogleAuth,
  onCompleteContributorProfile,
}: AuthModalProps) {
  const [authTab, setAuthTab] = useState<'login' | 'register'>(initialMode);
  const [selectedRole, setSelectedRole] = useState<RoleMode>(initialRole);
  const [studioName, setStudioName] = useState('');
  const [specialty, setSpecialty] = useState('Game & Aplikasi');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>(['React', 'UI/UX']);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAuthTab(initialMode);
      setSelectedRole(initialRole);
      setFormError(null);
      if (userDisplayName && !studioName) {
        setStudioName(`${userDisplayName} Studio`.slice(0, 60));
      }
    }
  }, [open, initialMode, initialRole, userDisplayName]);

  if (!open) return null;

  const toggleSkill = (skill: string) => {
    setSkills((prev) => {
      if (prev.includes(skill)) return prev.filter((s) => s !== skill);
      if (prev.length >= 6) return prev;
      return [...prev, skill];
    });
  };

  const handleSubmitContributor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (studioName.trim().length < 2) {
      setFormError('Nama studio / kreator minimal 2 karakter.');
      return;
    }
    if (skills.length === 0) {
      setFormError('Pilih minimal 1 keahlian utama.');
      return;
    }
    setFormError(null);
    await onCompleteContributorProfile({
      studioName: studioName.trim().slice(0, 80),
      specialty: specialty.trim().slice(0, 60) || 'Digital Creator',
      bio: bio.trim().slice(0, 400),
      skills,
    });
  };

  const showContributorSetup = needsContributorFormOnly && isSignedIn;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Autentikasi Diginurz"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#0c1218]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {showContributorSetup
                ? 'Lengkapi Profil Kontributor'
                : authTab === 'login'
                ? 'Masuk ke Diginurz'
                : 'Daftar Akun Diginurz'}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              {showContributorSetup
                ? 'Setelah selesai, Anda dapat langsung mengunggah dan menjual aset digital.'
                : 'Pilih jalur masuk yang sesuai: Pembeli / Kolektor atau Kontributor memiliki akses berbeda.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {(errorMessage || formError) && (
          <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
            {formError || errorMessage}
          </div>
        )}

        {showContributorSetup ? (
          <form onSubmit={handleSubmitContributor} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Nama Studio / Brand Kreator
              </label>
              <input
                type="text"
                value={studioName}
                onChange={(e) => setStudioName(e.target.value)}
                placeholder="Contoh: Nusantara Pixel Forge"
                maxLength={80}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Spesialisasi Utama
              </label>
              <input
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="Contoh: UI Kit, Game 3D, Vector, Audio"
                maxLength={60}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Bio Singkat
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ceritakan pengalaman atau jenis aset yang Anda rancang..."
                maxLength={400}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Pilih Keahlian (maks. 6)
                </span>
                <span className="font-mono text-slate-500 tabular-nums">{skills.length}/6</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_SKILLS.slice(0, 18).map((skill) => {
                  const active = skills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-teal-500 bg-teal-500/15 text-teal-700 dark:text-teal-300'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-white/10 dark:text-slate-400 dark:hover:border-white/25'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-500 disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
              >
                {loading ? 'Menyimpan...' : 'Aktifkan Studio Kontributor'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Login / Register segmented tabs */}
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                  authTab === 'login'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#15202b] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('register')}
                className={`rounded-lg py-2 text-sm font-semibold transition-colors ${
                  authTab === 'register'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#15202b] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Daftar Baru
              </button>
            </div>

            {/* Distinct role selection cards */}
            <div className="grid gap-3 sm:grid-cols-2">
              {/* Role: Buyer / Collector */}
              <button
                type="button"
                onClick={() => setSelectedRole('buyer')}
                className={`flex flex-col rounded-2xl border p-4 text-left transition-all ${
                  selectedRole === 'buyer'
                    ? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500/40 dark:border-amber-400 dark:bg-amber-500/10'
                    : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  {selectedRole === 'buyer' && (
                    <CheckCircle2 className="h-5 w-5 text-amber-500" />
                  )}
                </div>
                <div className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                  Pembeli / Kolektor
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Khusus menjelajahi katalog, menyimpan favorit, membeli aset (DANA, GoPay, QRIS, PayPal, SeaBank), dan mengunduh file Anda.
                </p>
              </button>

              {/* Role: Contributor */}
              <button
                type="button"
                onClick={() => setSelectedRole('contributor')}
                className={`flex flex-col rounded-2xl border p-4 text-left transition-all ${
                  selectedRole === 'contributor'
                    ? 'border-teal-500 bg-teal-50/70 ring-1 ring-teal-500/40 dark:border-teal-400 dark:bg-teal-500/10'
                    : 'border-slate-200 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-400">
                    <Upload className="h-5 w-5" />
                  </div>
                  {selectedRole === 'contributor' && (
                    <CheckCircle2 className="h-5 w-5 text-teal-500" />
                  )}
                </div>
                <div className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                  Kontributor / Kreator
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Dapatkan Studio Kreator untuk mengunggah, menjual (Gratis atau Premium), mengedit, dan mem-preview aset digital ke seluruh pembeli.
                </p>
              </button>
            </div>

            {/* Clear notice explaining buyer/collector restriction */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
              {selectedRole === 'buyer' ? (
                <>
                  <strong className="text-slate-900 dark:text-white">Keterangan Pembeli / Kolektor:</strong>{' '}
                  Akun Anda masuk sebagai kolektor dan tidak dapat mengunggah aset sebelum mendaftar sebagai Kontributor melalui menu <em>Collector → Daftar sebagai Kontributor</em>.
                </>
              ) : (
                <>
                  <strong className="text-slate-900 dark:text-white">Keterangan Kontributor:</strong>{' '}
                  Setelah autentikasi Google, Anda akan diarahkan melengkapi nama studio & keahlian agar dapat langsung menerbitkan aset gratis maupun berbayar.
                </>
              )}
            </div>

            {/* Google Sign-In CTA */}
            <button
              type="button"
              disabled={loading}
              onClick={() => onGoogleAuth(selectedRole)}
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-white/15 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              {loading
                ? 'Menghubungkan ke Google...'
                : `${authTab === 'login' ? 'Masuk' : 'Daftar'} dengan Google sebagai ${
                    selectedRole === 'contributor' ? 'Kontributor' : 'Pembeli / Kolektor'
                  }`}
            </button>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-teal-600 dark:text-teal-400" />
              Autentikasi aman melalui Firebase Google Auth
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
