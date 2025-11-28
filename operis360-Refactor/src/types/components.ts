// Types pour les composants React

import type { ReactNode, HTMLAttributes, ButtonHTMLAttributes, InputHTMLAttributes } from 'react';
import type {
  Client,
  Produit,
  Fournisseur,
  Facture,
  Devis,
  Paiement,
  Depense,
  AchatFournisseur,
  PaiementFournisseur,
  Configuration,
  ConfigurationForm,
  Emprunt,
  MouvementStock,
  FactureItem,
} from './models';

// ==================== Base Props ====================

export interface BaseProps {
  className?: string;
  children?: ReactNode;
}

export interface BaseComponentProps extends BaseProps {
  id?: string;
  'data-testid'?: string;
}

// ==================== Form Props ====================

export interface FormProps<T> extends BaseProps {
  initialData?: T | null;
  onSubmit: (data: T) => void | Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
  isEditing?: boolean;
}

export interface FormFieldProps extends BaseProps {
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  helpText?: string;
}

// ==================== List Props ====================

export interface ListProps<T> extends BaseProps {
  items: T[];
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  onView?: (item: T) => void;
  isLoading?: boolean;
  emptyMessage?: string;
}

export interface PaginatedListProps<T> extends ListProps<T> {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

// ==================== Card Props ====================

export interface CardProps<T> extends BaseProps {
  item: T;
  onEdit?: () => void;
  onDelete?: () => void;
  onView?: () => void;
  selected?: boolean;
  onClick?: () => void;
}

// ==================== Modal/Dialog Props ====================

export interface ModalProps extends BaseProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export interface ConfirmModalProps extends ModalProps {
  onConfirm: () => void | Promise<void>;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive';
  isLoading?: boolean;
}

// ==================== Entity-Specific Props ====================

// Client
export type ClientFormProps = FormProps<Client>;
export type ClientListProps = ListProps<Client>;
export type ClientCardProps = CardProps<Client>;

// Produit
export type ProduitFormProps = FormProps<Produit>;
export type ProduitListProps = ListProps<Produit>;
export type ProduitCardProps = CardProps<Produit>;

// Fournisseur
export type FournisseurFormProps = FormProps<Fournisseur>;
export type FournisseurListProps = ListProps<Fournisseur>;
export type FournisseurCardProps = CardProps<Fournisseur>;

// Facture
export type FactureFormProps = FormProps<Facture>;
export type FactureListProps = ListProps<Facture>;

// Devis
export type DevisFormProps = FormProps<Devis>;
export type DevisListProps = ListProps<Devis>;

// Paiement
export type PaiementFormProps = FormProps<Paiement>;
export type PaiementListProps = ListProps<Paiement>;

// Depense
export type DepenseFormProps = FormProps<Depense>;
export type DepenseListProps = ListProps<Depense>;

// Emprunt
export type EmpruntFormProps = FormProps<Emprunt>;
export type EmpruntListProps = ListProps<Emprunt>;
export type EmpruntCardProps = CardProps<Emprunt>;

// Configuration
export type ConfigurationFormProps = FormProps<ConfigurationForm>;

// ==================== Document Props ====================

export interface DocumentPreviewProps extends BaseProps {
  document: Facture | Devis;
  type: 'facture' | 'devis';
  config?: ConfigurationForm;
  template?: string;
}

export interface DocumentItemsProps extends BaseProps {
  items: FactureItem[];
  onChange?: (items: FactureItem[]) => void;
  readOnly?: boolean;
}

// ==================== Chart Props ====================

export interface ChartData {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface ChartProps extends BaseProps {
  data: ChartData[];
  title?: string;
  height?: number;
  loading?: boolean;
}

export interface LineChartProps extends ChartProps {
  xKey: string;
  yKey: string;
  color?: string;
}

export interface BarChartProps extends ChartProps {
  xKey: string;
  yKey: string;
  color?: string;
}

export interface PieChartProps extends ChartProps {
  nameKey: string;
  valueKey: string;
  colors?: string[];
}

// ==================== Dashboard Props ====================

export interface KPICardProps extends BaseProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  loading?: boolean;
}

export interface StatsCardProps extends BaseProps {
  title: string;
  stats: Array<{
    label: string;
    value: string | number;
    color?: string;
  }>;
  loading?: boolean;
}

// ==================== Filter Props ====================

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterProps extends BaseProps {
  filters: Record<string, string>;
  onChange: (filters: Record<string, string>) => void;
  options?: {
    statuts?: FilterOption[];
    categories?: FilterOption[];
    periodes?: FilterOption[];
  };
}

export interface DateRangeFilterProps extends BaseProps {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (start: Date | null, end: Date | null) => void;
}

// ==================== Table Props ====================

export interface Column<T> {
  key: keyof T | string;
  header: string;
  cell?: (item: T) => ReactNode;
  sortable?: boolean;
  width?: string | number;
  align?: 'left' | 'center' | 'right';
}

export interface TableProps<T> extends BaseProps {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (item: T) => void;
  selectedRows?: string[];
  onSelectRows?: (ids: string[]) => void;
  loading?: boolean;
  emptyMessage?: string;
}

// ==================== Upload Props ====================

export interface FileUploadProps extends BaseProps {
  onUpload: (file: File) => void | Promise<void>;
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  disabled?: boolean;
  uploading?: boolean;
  progress?: number;
}

export interface ImagePreviewProps extends BaseProps {
  src: string;
  alt?: string;
  onRemove?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

// ==================== Navigation Props ====================

export interface NavItem {
  label: string;
  href: string;
  icon?: ReactNode;
  badge?: string | number;
  children?: NavItem[];
}

export interface SidebarProps extends BaseProps {
  items: NavItem[];
  collapsed?: boolean;
  onToggle?: () => void;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps extends BaseProps {
  items: BreadcrumbItem[];
}

// ==================== Loading States ====================

export interface LoadingProps extends BaseProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

export interface SkeletonProps extends BaseProps {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  animation?: 'pulse' | 'wave' | 'none';
}

// ==================== Alert Props ====================

export type AlertVariant = 'default' | 'success' | 'warning' | 'error' | 'info';

export interface AlertProps extends BaseProps {
  variant?: AlertVariant;
  title?: string;
  description?: string;
  icon?: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
}

// ==================== Badge Props ====================

export type BadgeVariant = 
  | 'default' 
  | 'secondary' 
  | 'destructive' 
  | 'outline' 
  | 'success' 
  | 'warning';

export interface BadgeProps extends BaseProps {
  variant?: BadgeVariant;
}

// ==================== Button Props ====================

export type ButtonVariant = 
  | 'default' 
  | 'destructive' 
  | 'outline' 
  | 'secondary' 
  | 'ghost' 
  | 'link';

export type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

// ==================== Input Props ====================

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helpText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps extends BaseProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  label?: string;
}

