import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  Search,
  LayoutGrid,
  List,
  X,
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Upload,
  Smartphone,
} from 'lucide-react';
import { AdSenseFooter } from './components/AdSenseFooter';
import { AndroidApkModal } from './components/AndroidApkModal';
import { AssetCard } from './components/AssetCard';
import { AssetDetailModal } from './components/AssetDetailModal';
import { AuthModal } from './components/AuthModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ContributorStudio } from './components/ContributorStudio';
import { MenuDrawer } from './components/MenuDrawer';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OrdersDrawer } from './components/OrdersDrawer';
import { ALL_SKILLS, CATEGORIES, CURATED_ASSETS } from './data/catalog';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isQuotaExceededError,
  OperationType,
  testConnection,
} from './lib/firebase';
import { generateOrderCode, isSafeHttpUrl, sanitizeId } from './lib/format';
import type {
  AssetCategory,
  CartItem,
  ContributorProfile,
  DigitalAsset,
  OrderItem,
  OrderRecord,
  PaymentMethod,
  RoleMode,
  ThemeMode,
  ViewMode,
} from './types';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error) {
    console.error('Diginurz UI Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#070a0d] p-6 text-slate-100">
          <div className="max-w-md rounded-2xl border border-white/10 bg-[#0c1218] p-6 text-center">
            <h1 className="font-display text-xl font-bold">Terjadi Kendala Aplikasi</h1>
            <p className="mt-2 text-sm text-slate-400">
              Muat ulang halaman untuk melanjutkan. Jika masalah berlanjut, hubungi Ahmadnurzaman46@gmail.com.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

interface ToastState {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'error';
}

function getStoredValue<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function DiginurzApp() {
  // Preferences
  const [theme, setTheme] = useState<ThemeMode>(() =>
    getStoredValue<ThemeMode>('diginurz_theme', 'dark'),
  );
  const [viewMode, setViewMode] = useState<ViewMode>(() =>
    getStoredValue<ViewMode>('diginurz_view', 'grid'),
  );
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(() =>
    getStoredValue<boolean>('diginurz_anim', true),
  );

  // Auth & Role
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [roleMode, setRoleMode] = useState<RoleMode>('buyer');
  const [contributorProfile, setContributorProfile] = useState<ContributorProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Data collections
  const [remoteAssets, setRemoteAssets] = useState<DigitalAsset[]>([]);
  const [ownDraftAssets, setOwnDraftAssets] = useState<DigitalAsset[]>([]);
  const [contributors, setContributors] = useState<ContributorProfile[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    getStoredValue<CartItem[]>('diginurz_cart', []),
  );

  // Navigation & Filters
  const [activeTab, setActiveTab] = useState<'catalog' | 'studio' | 'skills'>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<AssetCategory | 'all'>('all');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'premium'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'price_asc' | 'price_desc'>('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string | null>(null);

  // Modals & Drawers
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [apkModalOpen, setApkModalOpen] = useState(false);
  const [detailAsset, setDetailAsset] = useState<DigitalAsset | null>(null);
  const [editingAsset, setEditingAsset] = useState<DigitalAsset | null>(null);
  const pwa = usePWAInstall();
  const [authModalState, setAuthModalState] = useState<{
    open: boolean;
    mode: 'login' | 'register';
    role: RoleMode;
    contributorFormOnly: boolean;
  }>({ open: false, mode: 'login', role: 'buyer', contributorFormOnly: false });
  const [savingAsset, setSavingAsset] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: ToastState['tone'] = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3400);
  }, []);

  // Sync Tailwind dark class & localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('diginurz_theme', JSON.stringify(theme));
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem('diginurz_view', JSON.stringify(viewMode));
    } catch {
      // ignore
    }
  }, [viewMode]);

  useEffect(() => {
    try {
      localStorage.setItem('diginurz_anim', JSON.stringify(animationsEnabled));
    } catch {
      // ignore
    }
  }, [animationsEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem('diginurz_cart', JSON.stringify(cartItems));
    } catch {
      // ignore
    }
  }, [cartItems]);

  // Startup connectivity check + public catalog fetch
  const loadPublicCatalog = useCallback(async () => {
    try {
      const assetsQ = query(
        collection(db, 'assets'),
        where('status', '==', 'published'),
        limit(50),
      );
      const snap = await getDocs(assetsQ);
      const fetched: DigitalAsset[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DigitalAsset, 'id'>),
      }));
      setRemoteAssets(fetched);
    } catch (error) {
      if (isQuotaExceededError(error)) {
        showToast('Kuota harian database tercapai. Menampilkan katalog kurasi.', 'info');
      } else {
        console.error('Public assets fetch error:', error);
      }
    }

    try {
      const contribQ = query(collection(db, 'contributors'), limit(30));
      const snap = await getDocs(contribQ);
      const fetched: ContributorProfile[] = snap.docs.map(
        (d) => d.data() as ContributorProfile,
      );
      setContributors(fetched);
    } catch (error) {
      console.error('Public contributors fetch error:', error);
    }
  }, [showToast]);

  useEffect(() => {
    void testConnection().then(() => {
      void loadPublicCatalog();
    });
  }, [loadPublicCatalog]);

  // Load user-specific data once authenticated
  const loadUserData = useCallback(
    async (currentUser: User) => {
      const uid = currentUser.uid;
      try {
        const userRef = doc(db, 'users', uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data() as {
            roleMode?: RoleMode;
            preferredTheme?: ThemeMode;
          };
          if (data.roleMode) setRoleMode(data.roleMode);
          if (data.preferredTheme) setTheme(data.preferredTheme);
        }
      } catch (err) {
        console.error('Load user profile error:', err);
      }

      try {
        const contribRef = doc(db, 'contributors', uid);
        const contribSnap = await getDoc(contribRef);
        if (contribSnap.exists()) {
          setContributorProfile(contribSnap.data() as ContributorProfile);
        } else {
          setContributorProfile(null);
        }
      } catch (err) {
        console.error('Load contributor error:', err);
      }

      try {
        const draftQ = query(
          collection(db, 'assets'),
          where('creatorId', '==', uid),
          limit(50),
        );
        const draftSnap = await getDocs(draftQ);
        const owned: DigitalAsset[] = draftSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DigitalAsset, 'id'>),
        }));
        setOwnDraftAssets(owned);
      } catch (err) {
        console.error('Load own assets error:', err);
      }

      try {
        const favQ = query(
          collection(db, 'favorites'),
          where('userId', '==', uid),
          limit(100),
        );
        const favSnap = await getDocs(favQ);
        setFavoriteIds(favSnap.docs.map((d) => String(d.data().assetId || '')));
      } catch (err) {
        console.error('Load favorites error:', err);
      }

      setOrdersLoading(true);
      try {
        const orderQ = query(
          collection(db, 'orders'),
          where('buyerId', '==', uid),
          limit(30),
        );
        const orderSnap = await getDocs(orderQ);
        const loadedOrders: OrderRecord[] = [];
        for (const orderDoc of orderSnap.docs) {
          const orderData = orderDoc.data() as Omit<OrderRecord, 'id' | 'items'>;
          let items: OrderItem[] = [];
          try {
            const itemsSnap = await getDocs(
              query(collection(db, 'orders', orderDoc.id, 'items'), limit(50)),
            );
            items = itemsSnap.docs.map((i) => ({
              id: i.id,
              ...(i.data() as Omit<OrderItem, 'id'>),
            }));
          } catch (itemErr) {
            console.error('Load order items error:', itemErr);
          }
          loadedOrders.push({
            id: orderDoc.id,
            ...orderData,
            items,
          });
        }
        loadedOrders.sort((a, b) => {
          const ta =
            a.createdAt && typeof a.createdAt === 'object' && 'seconds' in a.createdAt
              ? (a.createdAt as { seconds: number }).seconds
              : 0;
          const tb =
            b.createdAt && typeof b.createdAt === 'object' && 'seconds' in b.createdAt
              ? (b.createdAt as { seconds: number }).seconds
              : 0;
          return tb - ta;
        });
        setOrders(loadedOrders);
      } catch (err) {
        console.error('Load orders error:', err);
      } finally {
        setOrdersLoading(false);
      }
    },
    [],
  );

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadUserData(firebaseUser);
      } else {
        setRoleMode('buyer');
        setContributorProfile(null);
        setOwnDraftAssets([]);
        setOrders([]);
        setFavoriteIds([]);
        if (activeTab === 'studio') setActiveTab('catalog');
      }
    });
    return unsubscribe;
  }, [loadUserData]);

  // Combined catalog: Firestore published assets + curated starter assets
  const allPublicAssets = useMemo(() => {
    const byId = new Map<string, DigitalAsset>();
    remoteAssets.forEach((asset) => {
      if (asset.status === 'published') byId.set(asset.id, asset);
    });
    CURATED_ASSETS.forEach((asset) => {
      if (!byId.has(asset.id)) byId.set(asset.id, asset);
    });
    return Array.from(byId.values());
  }, [remoteAssets]);

  const purchasedAssetIds = useMemo(() => {
    const set = new Set<string>();
    orders.forEach((order) => {
      if (order.paymentStatus === 'paid') {
        order.items?.forEach((item) => set.add(item.assetId));
      }
    });
    return set;
  }, [orders]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = allPublicAssets.filter((asset) => {
      if (selectedCategory !== 'all' && asset.category !== selectedCategory) return false;
      if (priceFilter === 'free' && !asset.isFree) return false;
      if (priceFilter === 'premium' && asset.isFree) return false;
      if (selectedSkill && !asset.skillTags.includes(selectedSkill)) return false;
      if (q) {
        const hay = `${asset.title} ${asset.description} ${asset.creatorName} ${asset.formatLabel} ${asset.skillTags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'popular') sorted.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
    if (sortBy === 'price_asc') sorted.sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') sorted.sort((a, b) => b.price - a.price);
    if (sortBy === 'newest') {
      sorted.sort((a, b) => {
        const ta = a.isCurated ? 0 : 1;
        const tb = b.isCurated ? 0 : 1;
        return tb - ta;
      });
    }
    return sorted;
  }, [allPublicAssets, selectedCategory, priceFilter, selectedSkill, searchQuery, sortBy]);

  const recommendedAssets = useMemo(
    () => allPublicAssets.filter((a) => a.featured).slice(0, 6),
    [allPublicAssets],
  );

  const cartIdSet = useMemo(
    () => new Set(cartItems.map((i) => i.asset.id)),
    [cartItems],
  );

  const favoriteIdSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  // --- Handlers ---

  const handleToggleTheme = async () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          preferredTheme: next,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Non-blocking preference sync
      }
    }
  };

  const handleOpenAuth = (mode: 'login' | 'register', targetRole: RoleMode = 'buyer') => {
    setAuthError(null);
    setAuthModalState({
      open: true,
      mode,
      role: targetRole,
      contributorFormOnly: false,
    });
  };

  const handleOpenContributorSignup = () => {
    if (!user) {
      setAuthError(null);
      setAuthModalState({
        open: true,
        mode: 'register',
        role: 'contributor',
        contributorFormOnly: false,
      });
      return;
    }
    if (contributorProfile) {
      setRoleMode('contributor');
      setActiveTab('studio');
      showToast('Masuk ke Studio Kontributor.', 'success');
      return;
    }
    setAuthError(null);
    setAuthModalState({
      open: true,
      mode: 'register',
      role: 'contributor',
      contributorFormOnly: true,
    });
  };

  const handleGoogleAuth = async (targetRole: RoleMode) => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedUser = cred.user;
      const userRef = doc(db, 'users', signedUser.uid);
      const existingSnap = await getDoc(userRef);

      if (!existingSnap.exists()) {
        try {
          await setDoc(userRef, {
            userId: signedUser.uid,
            email: (signedUser.email || 'user@diginurz.ai.studio').slice(0, 180),
            displayName: (signedUser.displayName || 'Pengguna Diginurz').slice(0, 80),
            photoURL: signedUser.photoURL || '',
            roleMode: targetRole === 'contributor' ? 'buyer' : 'buyer',
            preferredTheme: theme,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (writeErr) {
          handleFirestoreError(writeErr, OperationType.CREATE, `users/${signedUser.uid}`);
        }
      }

      // Check if user already has a contributor profile
      const contribSnap = await getDoc(doc(db, 'contributors', signedUser.uid));
      const hasContributor = contribSnap.exists();

      if (targetRole === 'contributor') {
        if (hasContributor) {
          setContributorProfile(contribSnap.data() as ContributorProfile);
          setRoleMode('contributor');
          await updateDoc(userRef, {
            roleMode: 'contributor',
            updatedAt: serverTimestamp(),
          });
          setAuthModalState((prev) => ({ ...prev, open: false }));
          setActiveTab('studio');
          showToast('Selamat datang kembali di Studio Kontributor!', 'success');
        } else {
          setRoleMode('buyer');
          setAuthModalState({
            open: true,
            mode: 'register',
            role: 'contributor',
            contributorFormOnly: true,
          });
        }
      } else {
        setRoleMode('buyer');
        if (existingSnap.exists()) {
          await updateDoc(userRef, {
            roleMode: 'buyer',
            updatedAt: serverTimestamp(),
          });
        }
        setAuthModalState((prev) => ({ ...prev, open: false }));
        setActiveTab('catalog');
        showToast('Berhasil masuk sebagai Pembeli / Kolektor.', 'success');
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Jendela login Google ditutup sebelum selesai.');
      } else if (msg.includes('unauthorized-domain')) {
        setAuthError('Domain ini belum diizinkan pada Firebase Auth Console.');
      } else {
        setAuthError('Gagal masuk dengan Google. Silakan coba lagi.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCompleteContributorProfile = async (payload: {
    studioName: string;
    specialty: string;
    bio: string;
    skills: string[];
  }) => {
    if (!user) return;
    setAuthLoading(true);
    setAuthError(null);
    const uid = user.uid;
    const contribRef = doc(db, 'contributors', uid);
    try {
      const profileData: ContributorProfile = {
        ownerId: uid,
        studioName: payload.studioName,
        specialty: payload.specialty,
        bio: payload.bio,
        skills: payload.skills.slice(0, 8),
        verified: false,
        totalSales: 0,
      };
      await setDoc(contribRef, {
        ...profileData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'users', uid), {
        roleMode: 'contributor',
        updatedAt: serverTimestamp(),
      });
      setContributorProfile(profileData);
      setContributors((prev) => [profileData, ...prev.filter((c) => c.ownerId !== uid)]);
      setRoleMode('contributor');
      setAuthModalState((prev) => ({ ...prev, open: false }));
      setActiveTab('studio');
      showToast('Akun Kontributor aktif! Anda sekarang dapat mengunggah aset.', 'success');
    } catch (error) {
      console.error('Contributor registration error:', error);
      setAuthError('Gagal menyimpan profil Kontributor. Pastikan email Google Anda terverifikasi.');
      handleFirestoreError(error, OperationType.WRITE, `contributors/${uid}`);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSwitchRole = async (nextRole: RoleMode) => {
    if (!user) return;
    if (nextRole === 'contributor' && !contributorProfile) {
      handleOpenContributorSignup();
      return;
    }
    setRoleMode(nextRole);
    setActiveTab(nextRole === 'contributor' ? 'studio' : 'catalog');
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        roleMode: nextRole,
        updatedAt: serverTimestamp(),
      });
      showToast(
        nextRole === 'contributor'
          ? 'Beralih ke Mode Kontributor.'
          : 'Beralih ke Mode Pembeli / Kolektor.',
        'info',
      );
    } catch {
      // non-blocking
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      showToast('Anda telah keluar dari Diginurz.', 'info');
    } catch {
      showToast('Gagal keluar dari akun.', 'error');
    }
  };

  const handleToggleFavorite = async (asset: DigitalAsset) => {
    if (!user) {
      showToast('Silakan login sebagai Pembeli / Kolektor untuk menyimpan favorit.', 'info');
      handleOpenAuth('login', 'buyer');
      return;
    }
    const favId = sanitizeId(`${user.uid}_${asset.id}`);
    const favRef = doc(db, 'favorites', favId);
    const exists = favoriteIdSet.has(asset.id);
    try {
      if (exists) {
        await deleteDoc(favRef);
        setFavoriteIds((prev) => prev.filter((id) => id !== asset.id));
        showToast('Dihapus dari favorit.', 'info');
      } else {
        await setDoc(favRef, {
          userId: user.uid,
          assetId: sanitizeId(asset.id),
          createdAt: serverTimestamp(),
        });
        setFavoriteIds((prev) => [...prev, asset.id]);
        showToast('Disimpan ke koleksi favorit.', 'success');
      }
    } catch (error) {
      showToast('Tidak dapat memperbarui favorit saat ini.', 'error');
      handleFirestoreError(error, OperationType.WRITE, `favorites/${favId}`);
    }
  };

  const handleQuickAddCart = (asset: DigitalAsset) => {
    if (asset.isFree) {
      void handleFreeDownload(asset);
      return;
    }
    if (cartIdSet.has(asset.id)) {
      setCartOpen(true);
      return;
    }
    setCartItems((prev) => [...prev, { asset, addedAt: Date.now() }]);
    showToast(`"${asset.title.slice(0, 32)}..." ditambahkan ke keranjang.`, 'success');
  };

  const handleRemoveCartItem = (assetId: string) => {
    setCartItems((prev) => prev.filter((item) => item.asset.id !== assetId));
  };

  const handleFreeDownload = async (asset: DigitalAsset) => {
    if (user && !asset.isCurated && asset.status === 'published') {
      try {
        await updateDoc(doc(db, 'assets', asset.id), {
          downloads: increment(1),
          updatedAt: serverTimestamp(),
        });
        setRemoteAssets((prev) =>
          prev.map((a) => (a.id === asset.id ? { ...a, downloads: a.downloads + 1 } : a)),
        );
      } catch {
        // non-blocking counter update
      }
    }
    if (isSafeHttpUrl(asset.fileUrl)) {
      const anchor = document.createElement('a');
      anchor.href = asset.fileUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.click();
      showToast(`Membuka tautan unduhan: ${asset.title.slice(0, 36)}`, 'success');
    } else {
      showToast('Tautan file belum dilengkapi oleh kontributor.', 'info');
    }
  };

  const handleConfirmOrder = async (payload: {
    paymentMethod: PaymentMethod;
    paymentReference: string;
    totalAmount: number;
    currency: 'IDR' | 'USD';
  }) => {
    if (!user || cartItems.length === 0) return;
    setSubmittingOrder(true);
    const orderId = sanitizeId(`ord_${Date.now()}_${user.uid.slice(0, 6)}`);
    const orderCode = generateOrderCode();
    const orderRef = doc(db, 'orders', orderId);
    const paymentStatus: 'pending' | 'paid' =
      payload.paymentMethod === 'GRATIS' ? 'paid' : 'pending';

    try {
      const batch = writeBatch(db);
      batch.set(orderRef, {
        orderCode,
        buyerId: user.uid,
        paymentMethod: payload.paymentMethod,
        paymentStatus,
        totalAmount: Math.max(0, Math.round(payload.totalAmount)),
        currency: payload.currency,
        itemCount: cartItems.length,
        paymentReference: payload.paymentReference,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const createdItems: OrderItem[] = [];
      cartItems.forEach(({ asset }, idx) => {
        const itemId = sanitizeId(`item_${idx}_${asset.id.slice(0, 40)}`);
        const itemRef = doc(db, 'orders', orderId, 'items', itemId);
        const itemPayload: OrderItem = {
          assetId: sanitizeId(asset.id),
          title: asset.title.slice(0, 120),
          category: asset.category,
          formatLabel: asset.formatLabel.slice(0, 40),
          price: asset.isFree ? 0 : Math.max(0, Math.round(asset.price)),
          isFree: asset.isFree,
          creatorName: asset.creatorName.slice(0, 80),
          fileUrl: isSafeHttpUrl(asset.fileUrl) ? asset.fileUrl : '',
        };
        batch.set(itemRef, {
          ...itemPayload,
          createdAt: serverTimestamp(),
        });
        createdItems.push({ ...itemPayload, id: itemId });
      });

      await batch.commit();

      const newOrder: OrderRecord = {
        id: orderId,
        orderCode,
        buyerId: user.uid,
        paymentMethod: payload.paymentMethod,
        paymentStatus,
        totalAmount: payload.totalAmount,
        currency: payload.currency,
        itemCount: cartItems.length,
        paymentReference: payload.paymentReference,
        items: createdItems,
        createdAt: new Date().toISOString(),
      };

      setOrders((prev) => [newOrder, ...prev]);
      setCartItems([]);
      setCartOpen(false);
      setOrdersOpen(true);
      showToast(`Pesanan ${orderCode} berhasil dikonfirmasi!`, 'success');
    } catch (error) {
      showToast('Gagal menyimpan pesanan. Coba beberapa saat lagi.', 'error');
      handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleMarkOrderPaid = async (order: OrderRecord) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        paymentStatus: 'paid',
        updatedAt: serverTimestamp(),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, paymentStatus: 'paid' } : o)),
      );
      showToast(`Pesanan ${order.orderCode} lunas. Tautan unduhan aktif!`, 'success');
    } catch (error) {
      showToast('Gagal memperbarui status pesanan.', 'error');
      handleFirestoreError(error, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const handleSaveAsset = async (
    payload: Omit<DigitalAsset, 'id' | 'downloads' | 'featured' | 'creatorId' | 'creatorName'>,
    editingId?: string,
  ) => {
    if (!user || !contributorProfile) return;
    setSavingAsset(true);
    try {
      if (editingId) {
        const assetRef = doc(db, 'assets', editingId);
        await updateDoc(assetRef, {
          title: payload.title,
          category: payload.category,
          formatLabel: payload.formatLabel,
          description: payload.description,
          price: payload.price,
          isFree: payload.isFree,
          creatorName: contributorProfile.studioName,
          fileUrl: payload.fileUrl,
          storagePath: payload.storagePath || '',
          fileSizeLabel: payload.fileSizeLabel,
          version: payload.version,
          skillTags: payload.skillTags,
          status: payload.status,
          licenseType: payload.licenseType,
          previewNote: payload.previewNote || '',
          updatedAt: serverTimestamp(),
        });
        showToast('Perubahan aset berhasil disimpan.', 'success');
      } else {
        const newId = sanitizeId(`ast_${Date.now()}_${user.uid.slice(0, 6)}`);
        const assetRef = doc(db, 'assets', newId);
        await setDoc(assetRef, {
          title: payload.title,
          category: payload.category,
          formatLabel: payload.formatLabel,
          description: payload.description,
          price: payload.price,
          isFree: payload.isFree,
          creatorId: user.uid,
          creatorName: contributorProfile.studioName,
          fileUrl: payload.fileUrl,
          storagePath: payload.storagePath || '',
          fileSizeLabel: payload.fileSizeLabel,
          version: payload.version,
          skillTags: payload.skillTags,
          downloads: 0,
          featured: false,
          status: payload.status,
          licenseType: payload.licenseType,
          previewNote: payload.previewNote || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Aset baru berhasil dipublikasikan ke Diginurz!', 'success');
      }

      await loadPublicCatalog();
      const ownQ = query(
        collection(db, 'assets'),
        where('creatorId', '==', user.uid),
        limit(50),
      );
      const ownSnap = await getDocs(ownQ);
      setOwnDraftAssets(
        ownSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<DigitalAsset, 'id'>),
        })),
      );
    } catch (error) {
      showToast('Gagal menyimpan aset ke Firebase.', 'error');
      handleFirestoreError(error, OperationType.WRITE, 'assets');
    } finally {
      setSavingAsset(false);
    }
  };

  const handleDeleteAsset = async (asset: DigitalAsset) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'assets', asset.id));
      setOwnDraftAssets((prev) => prev.filter((a) => a.id !== asset.id));
      setRemoteAssets((prev) => prev.filter((a) => a.id !== asset.id));
      showToast('Aset berhasil dihapus.', 'info');
    } catch (error) {
      showToast('Gagal menghapus aset.', 'error');
      handleFirestoreError(error, OperationType.DELETE, `assets/${asset.id}`);
    }
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setPriceFilter('all');
    setSelectedSkill(null);
    setSearchQuery('');
    setSortBy('popular');
    setActiveTab('catalog');
  };

  return (
    <div
      className={`min-h-screen bg-[#f4f6f8] text-slate-900 transition-colors duration-200 dark:bg-[#070a0d] dark:text-slate-100 ${
        animationsEnabled ? '' : 'dz-paused'
      }`}
    >
      <Navbar
        user={user}
        roleMode={roleMode}
        contributorProfile={contributorProfile}
        cartCount={cartItems.length}
        orderCount={orders.length}
        activeTab={activeTab}
        onGoHome={() => setActiveTab('catalog')}
        onOpenMenuDrawer={() => setMenuOpen(true)}
        onOpenContributorSignup={handleOpenContributorSignup}
        onOpenSkillsBrowser={() => setActiveTab('skills')}
        onOpenStudio={() => setActiveTab('studio')}
        onOpenOrders={() => setOrdersOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={handleOpenAuth}
        onSwitchRole={handleSwitchRole}
        onSignOut={handleSignOut}
      />

      {/* Toast notification */}
      {toast && (
        <div
          className="fixed bottom-5 left-1/2 z-[60] flex max-w-sm -translate-x-1/2 items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-900 shadow-xl dark:border-white/15 dark:bg-[#101820] dark:text-white"
          role="status"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          ) : toast.tone === 'error' ? (
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
          ) : (
            <Sparkles className="h-4 w-4 shrink-0 text-teal-500" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <main className="catalog-grid-bg min-h-[75vh]">
        {activeTab === 'studio' && user && contributorProfile ? (
          <ContributorStudio
            userId={user.uid}
            contributor={contributorProfile}
            myAssets={ownDraftAssets}
            editingAsset={editingAsset}
            saving={savingAsset}
            onClearEditing={() => setEditingAsset(null)}
            onSaveAsset={handleSaveAsset}
            onDeleteAsset={handleDeleteAsset}
            onPreviewAsset={(asset) => setDetailAsset(asset)}
            onStartEdit={(asset) => {
              setEditingAsset(asset);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToCatalog={() => setActiveTab('catalog')}
          />
        ) : activeTab === 'skills' ? (
          <section className="mx-auto max-w-[1380px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
            <div className="border-b border-slate-200 pb-6 dark:border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab('catalog')}
                className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:underline dark:text-teal-400"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Katalog
              </button>
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
                Telusuri Berdasarkan Keahlian
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
                Temukan aset digital dan kontributor Diginurz sesuai software, bahasa pemrograman, atau bidang kreatif yang Anda butuhkan.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {ALL_SKILLS.map((skill) => {
                const count = allPublicAssets.filter((a) => a.skillTags.includes(skill)).length;
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => {
                      setSelectedSkill(skill);
                      setSelectedCategory('all');
                      setActiveTab('catalog');
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-teal-500 hover:text-teal-700 dark:border-white/10 dark:bg-[#0c1218] dark:text-slate-200 dark:hover:border-teal-400 dark:hover:text-teal-300"
                  >
                    <span>{skill}</span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Kontributor Terdaftar
              </h2>
              {contributors.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-white/15 dark:bg-white/[0.02]">
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Jadilah kontributor pertama yang menampilkan portofolio keahlian di Diginurz.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenContributorSignup}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950"
                  >
                    <Upload className="h-4 w-4" />
                    Daftar sebagai Kontributor
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {contributors.map((c) => (
                    <div
                      key={c.ownerId}
                      className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0c1218]"
                    >
                      <div className="font-display text-base font-bold text-slate-900 dark:text-white">
                        {c.studioName}
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-teal-700 dark:text-teal-400">
                        {c.specialty}
                      </div>
                      {c.bio && (
                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {c.bio}
                        </p>
                      )}
                      <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
                        {c.skills.join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        ) : (
          /* Landing Page: Catalog directly visible (threejsresources.com style) */
          <section className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6 lg:px-8">
            {/* Compact Header + Search + Controls */}
            <div className="flex flex-col gap-5 pb-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 [text-wrap:balance] dark:text-white sm:text-3xl">
                  Koleksi Aset Digital Siap Pakai
                </h1>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  Game, aplikasi, template Canva, vector, sheet, prompt AI, animasi, audio, web, dan repositori pilihan kreator.
                </p>
              </div>

              {/* Search Input + Android APK button */}
              <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center lg:w-auto">
                <div className="relative w-full lg:w-80">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari game, canva, vector, excel..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm text-slate-900 outline-none transition-colors focus:border-teal-500 dark:border-white/10 dark:bg-[#0c1218] dark:text-white dark:focus:border-teal-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                      aria-label="Hapus pencarian"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {!pwa.isInstalled && (
                  <button
                    type="button"
                    onClick={() => setApkModalOpen(true)}
                    className="inline-flex h-[42px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-teal-500/40 bg-teal-500/10 px-3.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-500/20 dark:text-teal-300"
                  >
                    <Smartphone className="h-4 w-4" />
                    {pwa.isInstallable ? 'Install App / APK' : 'Format APK'}
                  </button>
                )}
              </div>
            </div>

            {/* Category Rail (horizontal scroll on mobile, clean wrapped tabs on desktop) */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-3">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  selectedCategory === 'all'
                    ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500/50 dark:border-white/10 dark:bg-[#0c1218] dark:text-slate-300 dark:hover:border-white/25'
                }`}
              >
                Semua ({allPublicAssets.length})
              </button>
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-teal-600 bg-teal-600 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500/50 dark:border-white/10 dark:bg-[#0c1218] dark:text-slate-300 dark:hover:border-white/25'
                    }`}
                  >
                    {cat.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Toolbar: Price filter + active skill chip + Sort + Grid/List View toggle */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y border-slate-200/80 py-3 dark:border-white/10">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 dark:bg-white/5">
                  {(
                    [
                      { id: 'all', label: 'Semua' },
                      { id: 'free', label: 'Gratis' },
                      { id: 'premium', label: 'Premium' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPriceFilter(opt.id)}
                      className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                        priceFilter === opt.id
                          ? 'bg-white text-slate-900 shadow-sm dark:bg-[#15202b] dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {selectedSkill && (
                  <button
                    type="button"
                    onClick={() => setSelectedSkill(null)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/10 px-2.5 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300"
                  >
                    Keahlian: {selectedSkill}
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}

                <span className="hidden pl-2 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400 sm:inline">
                  {filteredAssets.length} aset ditemukan
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  aria-label="Urutkan aset"
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-teal-500 dark:border-white/10 dark:bg-[#0c1218] dark:text-slate-200"
                >
                  <option value="popular">Terpopuler</option>
                  <option value="newest">Terbaru</option>
                  <option value="price_asc">Harga Terendah</option>
                  <option value="price_desc">Harga Tertinggi</option>
                </select>

                {/* Preview Kotak (Grid) / List toggle */}
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 dark:border-white/10 dark:bg-[#0c1218]">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                      viewMode === 'grid'
                        ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                    title="Tampilan Kotak (Grid)"
                    aria-label="Tampilan Kotak"
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
                      viewMode === 'list'
                        ? 'bg-teal-600 text-white dark:bg-teal-500 dark:text-slate-950'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                    }`}
                    title="Tampilan List"
                    aria-label="Tampilan List"
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Catalog Display */}
            {filteredAssets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center dark:border-white/15 dark:bg-white/[0.02]">
                <p className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Tidak ada aset yang cocok dengan filter
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Coba ubah kata kunci pencarian atau reset filter kategori.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950"
                >
                  Tampilkan Semua Aset
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
                {filteredAssets.map((asset) => (
                  <AssetCard
                    key={asset.id}
                    asset={asset}
                    viewMode="grid"
                    isFavorite={favoriteIdSet.has(asset.id)}
                    isInCart={cartIdSet.has(asset.id)}
                    isOwnedByUser={Boolean(user && asset.creatorId === user.uid)}
                    onOpenDetail={(a) => setDetailAsset(a)}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickAddCart={handleQuickAddCart}
                    onEdit={(a) => {
                      setEditingAsset(a);
                      setActiveTab('studio');
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAssets.map((asset) => (
                  <AssetCard
                    key={asset.id}
                    asset={asset}
                    viewMode="list"
                    isFavorite={favoriteIdSet.has(asset.id)}
                    isInCart={cartIdSet.has(asset.id)}
                    isOwnedByUser={Boolean(user && asset.creatorId === user.uid)}
                    onOpenDetail={(a) => setDetailAsset(a)}
                    onToggleFavorite={handleToggleFavorite}
                    onQuickAddCart={handleQuickAddCart}
                    onEdit={(a) => {
                      setEditingAsset(a);
                      setActiveTab('studio');
                    }}
                  />
                ))}
              </div>
            )}

            {/* Quiet Contributor Callout */}
            {authReady && (!user || !contributorProfile) && (
              <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0c1218] sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Punya karya digital sendiri? Mulai jual di Diginurz.
                  </h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                    Daftar sebagai Kontributor untuk mengunggah aset gratis atau premium, lengkap dengan preview SVG animasi dan manajemen edit.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenContributorSignup}
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-500 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                >
                  <Upload className="h-4 w-4" />
                  Daftar sebagai Kontributor
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <AdSenseFooter />

      {/* Overlays, Drawers & Modals */}
      <MenuDrawer
        open={menuOpen}
        theme={theme}
        viewMode={viewMode}
        animationsEnabled={animationsEnabled}
        isInstallable={pwa.isInstallable}
        isInstalled={pwa.isInstalled}
        recommendedAssets={recommendedAssets}
        onClose={() => setMenuOpen(false)}
        onToggleTheme={handleToggleTheme}
        onChangeViewMode={setViewMode}
        onToggleAnimations={() => setAnimationsEnabled((prev) => !prev)}
        onResetFilters={handleResetFilters}
        onSelectRecommended={(asset) => setDetailAsset(asset)}
        onOpenContributorSignup={handleOpenContributorSignup}
        onOpenSkillsBrowser={() => setActiveTab('skills')}
        onOpenApkModal={() => setApkModalOpen(true)}
        onInstallPwa={async () => {
          const accepted = await pwa.install();
          if (accepted) showToast('Diginurz berhasil dipasang di perangkat Anda!', 'success');
          return accepted;
        }}
      />

      <CartCheckoutDrawer
        open={cartOpen}
        items={cartItems}
        isSignedIn={Boolean(user)}
        submitting={submittingOrder}
        onClose={() => setCartOpen(false)}
        onRemoveItem={handleRemoveCartItem}
        onRequestLogin={() => {
          setCartOpen(false);
          handleOpenAuth('login', 'buyer');
        }}
        onConfirmOrder={handleConfirmOrder}
      />

      <OrdersDrawer
        open={ordersOpen}
        isSignedIn={Boolean(user)}
        orders={orders}
        loading={ordersLoading}
        onClose={() => setOrdersOpen(false)}
        onRequestLogin={() => {
          setOrdersOpen(false);
          handleOpenAuth('login', 'buyer');
        }}
        onMarkPaid={handleMarkOrderPaid}
      />

      <AssetDetailModal
        asset={detailAsset}
        isFavorite={Boolean(detailAsset && favoriteIdSet.has(detailAsset.id))}
        isInCart={Boolean(detailAsset && cartIdSet.has(detailAsset.id))}
        isOwnedByUser={Boolean(detailAsset && user && detailAsset.creatorId === user.uid)}
        isPurchased={Boolean(detailAsset && purchasedAssetIds.has(detailAsset.id))}
        onClose={() => setDetailAsset(null)}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={(asset) => {
          handleQuickAddCart(asset);
          setDetailAsset(null);
        }}
        onFreeDownload={handleFreeDownload}
        onEdit={(asset) => {
          setEditingAsset(asset);
          setActiveTab('studio');
        }}
      />

      <AuthModal
        open={authModalState.open}
        initialMode={authModalState.mode}
        initialRole={authModalState.role}
        needsContributorFormOnly={authModalState.contributorFormOnly}
        isSignedIn={Boolean(user)}
        userDisplayName={user?.displayName || ''}
        loading={authLoading}
        errorMessage={authError}
        onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
        onGoogleAuth={handleGoogleAuth}
        onCompleteContributorProfile={handleCompleteContributorProfile}
      />

      <AndroidApkModal
        open={apkModalOpen}
        isInstallable={pwa.isInstallable}
        isInstalled={pwa.isInstalled}
        isIOS={pwa.isIOS}
        onClose={() => setApkModalOpen(false)}
        onInstallPwa={async () => {
          const accepted = await pwa.install();
          if (accepted) {
            setApkModalOpen(false);
            showToast('Diginurz berhasil dipasang di perangkat Anda!', 'success');
          }
          return accepted;
        }}
      />

      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <DiginurzApp />
    </AppErrorBoundary>
  );
}
