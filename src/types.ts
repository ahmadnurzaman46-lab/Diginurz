export type AssetCategory =
  | 'game'
  | 'aplikasi'
  | 'canva'
  | 'vector'
  | 'excel'
  | 'prompt_ai'
  | 'animasi_icon'
  | 'sfx_musik'
  | 'template_web'
  | 'zip_github';

export type PaymentMethod = 'DANA' | 'GoPay' | 'QRIS' | 'PayPal' | 'SeaBank' | 'GRATIS';

export type RoleMode = 'buyer' | 'contributor';

export type ViewMode = 'grid' | 'list';

export type ThemeMode = 'dark' | 'light';

export type LicenseType = 'Personal & Commercial' | 'Personal Only' | 'Open Source MIT';

export interface CategoryMeta {
  id: AssetCategory;
  label: string;
  shortLabel: string;
  defaultFormat: string;
  accentHex: string;
  description: string;
  skills: string[];
}

export interface DigitalAsset {
  id: string;
  title: string;
  category: AssetCategory;
  formatLabel: string;
  description: string;
  price: number;
  isFree: boolean;
  creatorId: string;
  creatorName: string;
  fileUrl: string;
  storagePath?: string;
  fileSizeLabel: string;
  version: string;
  skillTags: string[];
  downloads: number;
  featured: boolean;
  status: 'published' | 'draft';
  licenseType: LicenseType;
  previewNote?: string;
  isCurated?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  userId: string;
  email: string;
  displayName: string;
  photoURL?: string;
  roleMode: RoleMode;
  preferredTheme: ThemeMode;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContributorProfile {
  ownerId: string;
  studioName: string;
  specialty: string;
  bio: string;
  skills: string[];
  verified: boolean;
  totalSales: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  asset: DigitalAsset;
  addedAt: number;
}

export interface OrderItem {
  id?: string;
  assetId: string;
  title: string;
  category: AssetCategory;
  formatLabel: string;
  price: number;
  isFree: boolean;
  creatorName: string;
  fileUrl: string;
  createdAt?: unknown;
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  buyerId: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'pending' | 'paid' | 'cancelled';
  totalAmount: number;
  currency: 'IDR' | 'USD';
  itemCount: number;
  paymentReference?: string;
  items?: OrderItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FavoriteRecord {
  id: string;
  userId: string;
  assetId: string;
}

export interface PaymentMethodInfo {
  id: Exclude<PaymentMethod, 'GRATIS'>;
  name: string;
  subtitle: string;
  accountLabel: string;
  accountNumber: string;
  accountHolder: string;
  instructions: string;
  accentColor: string;
  feeNote: string;
}
