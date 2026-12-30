import { useState, useEffect, useRef } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  Upload,
  Pencil,
  Trash2,
  Eye,
  Plus,
  Check,
  FileUp,
  Link as LinkIcon,
  ArrowLeft,
} from 'lucide-react';
import { ALL_SKILLS, CATEGORIES, CATEGORY_MAP } from '../data/catalog';
import { storage } from '../lib/firebase';
import { formatDownloads, formatRupiah, isSafeHttpUrl } from '../lib/format';
import type {
  AssetCategory,
  ContributorProfile,
  DigitalAsset,
  LicenseType,
} from '../types';
import { CategorySvgPreview } from './CategorySvgPreview';

interface ContributorStudioProps {
  userId: string;
  contributor: ContributorProfile;
  myAssets: DigitalAsset[];
  editingAsset: DigitalAsset | null;
  saving: boolean;
  onClearEditing: () => void;
  onSaveAsset: (payload: Omit<DigitalAsset, 'id' | 'downloads' | 'featured' | 'creatorId' | 'creatorName'>, editingId?: string) => Promise<void>;
  onDeleteAsset: (asset: DigitalAsset) => Promise<void>;
  onPreviewAsset: (asset: DigitalAsset) => void;
  onStartEdit: (asset: DigitalAsset) => void;
  onBackToCatalog: () => void;
}

export function ContributorStudio({
  userId,
  contributor,
  myAssets,
  editingAsset,
  saving,
  onClearEditing,
  onSaveAsset,
  onDeleteAsset,
  onPreviewAsset,
  onStartEdit,
  onBackToCatalog,
}: ContributorStudioProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<AssetCategory>('game');
  const [formatLabel, setFormatLabel] = useState(CATEGORY_MAP.game.defaultFormat);
  const [description, setDescription] = useState('');
  const [isFree, setIsFree] = useState(false);
  const [priceInput, setPriceInput] = useState('75000');
  const [fileUrl, setFileUrl] = useState('');
  const [storagePath, setStoragePath] = useState('');
  const [fileSizeLabel, setFileSizeLabel] = useState('12 MB');
  const [version, setVersion] = useState('v1.0');
  const [licenseType, setLicenseType] = useState<LicenseType>('Personal & Commercial');
  const [status, setStatus] = useState<'published' | 'draft'>('published');
  const [previewNote, setPreviewNote] = useState('');
  const [skillTags, setSkillTags] = useState<string[]>(['Unity 3D']);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (editingAsset) {
      setTitle(editingAsset.title);
      setCategory(editingAsset.category);
      setFormatLabel(editingAsset.formatLabel);
      setDescription(editingAsset.description);
      setIsFree(editingAsset.isFree);
      setPriceInput(editingAsset.isFree ? '0' : String(editingAsset.price));
      setFileUrl(editingAsset.fileUrl);
      setStoragePath(editingAsset.storagePath || '');
      setFileSizeLabel(editingAsset.fileSizeLabel);
      setVersion(editingAsset.version);
      setLicenseType(editingAsset.licenseType);
      setStatus(editingAsset.status);
      setPreviewNote(editingAsset.previewNote || '');
      setSkillTags(editingAsset.skillTags || []);
      setErrorMsg(null);
    } else {
      resetForm();
    }
  }, [editingAsset]);

  const resetForm = () => {
    setTitle('');
    setCategory('game');
    setFormatLabel(CATEGORY_MAP.game.defaultFormat);
    setDescription('');
    setIsFree(false);
    setPriceInput('75000');
    setFileUrl('');
    setStoragePath('');
    setFileSizeLabel('12 MB');
    setVersion('v1.0');
    setLicenseType('Personal & Commercial');
    setStatus('published');
    setPreviewNote('');
    setSkillTags(['Unity 3D']);
    setErrorMsg(null);
  };

  const handleCategoryChange = (next: AssetCategory) => {
    setCategory(next);
    if (!editingAsset) {
      setFormatLabel(CATEGORY_MAP[next].defaultFormat);
      setSkillTags(CATEGORY_MAP[next].skills.slice(0, 2));
    }
  };

  const toggleSkill = (skill: string) => {
    setSkillTags((prev) => {
      if (prev.includes(skill)) return prev.filter((s) => s !== skill);
      if (prev.length >= 6) return prev;
      return [...prev, skill];
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setErrorMsg('Ukuran file langsung maksimal 15 MB. Untuk file lebih besar, tempel tautan Google Drive atau GitHub.');
      return;
    }
    setUploadingFile(true);
    setErrorMsg(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const path = `assets/${userId}/${Date.now()}_${safeName}`;
      const storageRef = ref(storage, path);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      setFileUrl(url);
      setStoragePath(path);
      const sizeMb = file.size / (1024 * 1024);
      setFileSizeLabel(sizeMb >= 1 ? `${sizeMb.toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`);
    } catch (err) {
      console.error('Storage upload error:', err);
      setErrorMsg(
        'Upload ke Firebase Storage belum tersedia atau aturan Storage belum dibuka. Anda tetap dapat menempelkan tautan Google Drive / GitHub / Canva di kolom File URL.',
      );
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const numericPrice = isFree ? 0 : Math.max(0, Math.round(Number(priceInput) || 0));

    if (trimmedTitle.length < 3) {
      setErrorMsg('Judul aset minimal 3 karakter.');
      return;
    }
    if (trimmedDesc.length < 10) {
      setErrorMsg('Deskripsi aset minimal 10 karakter agar pembeli paham isinya.');
      return;
    }
    if (fileUrl.trim() && !isSafeHttpUrl(fileUrl.trim())) {
      setErrorMsg('URL file harus diawali https:// atau http://');
      return;
    }
    if (!isFree && numericPrice <= 0) {
      setErrorMsg('Harga aset Premium harus lebih dari Rp 0 (atau pilih opsi GRATIS).');
      return;
    }

    setErrorMsg(null);
    await onSaveAsset(
      {
        title: trimmedTitle.slice(0, 120),
        category,
        formatLabel: (formatLabel.trim() || CATEGORY_MAP[category].defaultFormat).slice(0, 40),
        description: trimmedDesc.slice(0, 2000),
        price: numericPrice,
        isFree,
        fileUrl: fileUrl.trim(),
        storagePath: storagePath.trim().slice(0, 300),
        fileSizeLabel: fileSizeLabel.trim().slice(0, 30),
        version: version.trim().slice(0, 24),
        skillTags: skillTags.slice(0, 6),
        status,
        licenseType,
        previewNote: previewNote.trim().slice(0, 240),
      },
      editingAsset?.id,
    );
    resetForm();
    onClearEditing();
  };

  const totalDownloads = myAssets.reduce((sum, a) => sum + (a.downloads || 0), 0);
  const previewPrice = isFree ? 0 : Math.max(0, Math.round(Number(priceInput) || 0));

  return (
    <section className="mx-auto max-w-[1380px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 dark:border-white/10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onBackToCatalog}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Katalog
          </button>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
            Studio Kontributor — {contributor.studioName}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Unggah, edit, atur harga GRATIS atau Premium, dan pantau aset digital Anda.
          </p>
        </div>

        <div className="flex items-center gap-6 font-mono text-sm tabular-nums">
          <div>
            <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">Aset Aktif</div>
            <div className="text-xl font-bold text-slate-900 dark:text-white">{myAssets.length}</div>
          </div>
          <div>
            <div className="text-[11px] font-sans text-slate-500 dark:text-slate-400">Total Unduhan</div>
            <div className="text-xl font-bold text-teal-700 dark:text-teal-400">
              {formatDownloads(totalDownloads)}
            </div>
          </div>
        </div>
      </div>

      {/* Form + Live Preview Split */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form Left */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0c1218] lg:col-span-8"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
              {editingAsset ? <Pencil className="h-4 w-4 text-teal-500" /> : <Plus className="h-4 w-4 text-teal-500" />}
              {editingAsset ? 'Edit Aset Digital' : 'Upload Aset Baru'}
            </h2>
            {editingAsset && (
              <button
                type="button"
                onClick={onClearEditing}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
              >
                Batal Edit
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Judul Aset
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Starter Kit Dashboard Kasir Flutter & Firebase"
                maxLength={120}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Kategori (menentukan animasi SVG)
              </label>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as AssetCategory)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-[#111922] dark:text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Label Format File
              </label>
              <input
                type="text"
                value={formatLabel}
                onChange={(e) => setFormatLabel(e.target.value)}
                placeholder="ZIP · Unity/Godot"
                maxLength={40}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Deskripsi Lengkap
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan fitur, isi paket, kompatibilitas software, dan cara penggunaan..."
                maxLength={2000}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            {/* Free vs Premium selector */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Tipe Penjualan
              </label>
              <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => setIsFree(true)}
                  className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                    isFree
                      ? 'bg-[#22c55e] text-[#052312]'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  GRATIS
                </button>
                <button
                  type="button"
                  onClick={() => setIsFree(false)}
                  className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                    !isFree
                      ? 'bg-[#f5b82e] text-[#171207]'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  PREMIUM
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Harga (Rupiah)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                disabled={isFree}
                value={isFree ? '0' : priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder="75000"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-teal-500 disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            {/* File URL or Firebase Storage Upload */}
            <div className="sm:col-span-2">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <LinkIcon className="h-3.5 w-3.5 text-teal-500" />
                  Tautan Unduhan atau Upload File Gratis (Firebase Storage)
                </label>
                <button
                  type="button"
                  disabled={uploadingFile}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-700 hover:bg-teal-500/20 disabled:opacity-50 dark:text-teal-300"
                >
                  <FileUp className="h-3.5 w-3.5" />
                  {uploadingFile ? 'Mengunggah...' : 'Pilih File (maks. 15MB)'}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>
              <input
                type="url"
                value={fileUrl}
                onChange={(e) => setFileUrl(e.target.value)}
                placeholder="https://drive.google.com/... atau https://github.com/..."
                maxLength={1000}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ukuran File
              </label>
              <input
                type="text"
                value={fileSizeLabel}
                onChange={(e) => setFileSizeLabel(e.target.value)}
                placeholder="24 MB"
                maxLength={30}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Versi & Status Publikasi
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  placeholder="v1.0"
                  maxLength={24}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
                />
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs font-semibold text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-[#111922] dark:text-white"
                >
                  <option value="published">Tayang</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Lisensi
              </label>
              <select
                value={licenseType}
                onChange={(e) => setLicenseType(e.target.value as LicenseType)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-[#111922] dark:text-white"
              >
                <option value="Personal & Commercial">Personal & Commercial</option>
                <option value="Personal Only">Personal Only</option>
                <option value="Open Source MIT">Open Source MIT</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Catatan Preview (opsional)
              </label>
              <input
                type="text"
                value={previewNote}
                onChange={(e) => setPreviewNote(e.target.value)}
                placeholder="Contoh: Kompatibel Unity 2022 & Godot 4"
                maxLength={240}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-teal-500 dark:border-white/15 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Tag Keahlian (maks. 6)
                </span>
                <span className="font-mono text-slate-500 tabular-nums">{skillTags.length}/6</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SKILLS.slice(0, 18).map((skill) => {
                  const active = skillTags.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        active
                          ? 'border-teal-500 bg-teal-500/15 text-teal-700 dark:text-teal-300'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-white/10 dark:text-slate-400'
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10"
            >
              Reset
            </button>
            <button
              type="submit"
              disabled={saving || uploadingFile}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-500 disabled:opacity-50 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              {saving ? 'Menyimpan...' : editingAsset ? 'Simpan Perubahan' : 'Publikasikan Aset'}
              <Check className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Live Animated SVG Card Preview Right */}
        <div className="space-y-4 lg:col-span-4">
          <div className="sticky top-24 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <Eye className="h-4 w-4 text-teal-500" />
              Live Preview Kartu Katalog
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0c1218]">
              <div className="relative aspect-[16/11] w-full overflow-hidden">
                <CategorySvgPreview category={category} />
                <span className="absolute left-2.5 top-2.5 rounded-md bg-black/75 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-100 backdrop-blur-sm">
                  {formatLabel || CATEGORY_MAP[category].defaultFormat}
                </span>
                <span
                  className={`absolute bottom-2.5 right-2.5 rounded-md px-2.5 py-1 font-mono text-[11px] font-bold tabular-nums ${
                    isFree
                      ? 'bg-[#22c55e] text-[#052312]'
                      : 'bg-[#f5b82e] text-[#171207]'
                  }`}
                >
                  {formatRupiah(previewPrice)}
                </span>
              </div>
              <div className="space-y-2 p-3.5">
                <div className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                  {CATEGORY_MAP[category].shortLabel}
                </div>
                <div className="line-clamp-2 font-display text-[15px] font-semibold text-slate-900 dark:text-white">
                  {title.trim() || 'Judul aset digital Anda akan tampil di sini'}
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="truncate">{contributor.studioName}</span>
                  <span className="font-mono text-[11px]">0</span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
              Preview SVG animasi dihasilkan otomatis sesuai kategori sehingga setiap produk tampil konsisten, tajam, dan ringan di desktop maupun mobile.
            </div>
          </div>
        </div>
      </div>

      {/* My Published & Draft Assets */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Daftar Aset Saya ({myAssets.length})
        </h2>

        {myAssets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-10 text-center dark:border-white/15 dark:bg-white/[0.02]">
            <Upload className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
              Belum ada aset yang diunggah
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Gunakan formulir di atas untuk menerbitkan aset digital pertama Anda.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myAssets.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0c1218]"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <CategorySvgPreview category={item.category} />
                  <span className="absolute left-2.5 top-2.5 rounded bg-black/75 px-2 py-0.5 font-mono text-[10px] text-white">
                    {item.status === 'draft' ? 'Draft' : item.formatLabel}
                  </span>
                  <span
                    className={`absolute bottom-2.5 right-2.5 rounded px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                      item.isFree ? 'bg-[#22c55e] text-[#052312]' : 'bg-[#f5b82e] text-[#171207]'
                    }`}
                  >
                    {formatRupiah(item.price)}
                  </span>
                </div>
                <div className="space-y-3 p-4">
                  <div>
                    <div className="font-mono text-[11px] font-semibold text-teal-700 dark:text-teal-400">
                      {CATEGORY_MAP[item.category].shortLabel} · {formatDownloads(item.downloads)} unduhan
                    </div>
                    <h3 className="mt-1 line-clamp-2 font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>
                  </div>

                  {confirmDeleteId === item.id ? (
                    <div className="flex items-center justify-between gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs dark:bg-rose-500/10">
                      <span className="font-medium text-rose-700 dark:text-rose-300">Hapus aset ini?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded px-2 py-1 text-slate-600 hover:bg-white dark:text-slate-300"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteAsset(item);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded bg-rose-600 px-2 py-1 font-semibold text-white hover:bg-rose-500"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPreviewAsset(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-200 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartEdit(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-teal-500/40 bg-teal-500/10 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-500/20 dark:text-teal-300"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-rose-500 hover:bg-rose-50 dark:border-white/10 dark:hover:bg-rose-500/10"
                        aria-label="Hapus aset"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
