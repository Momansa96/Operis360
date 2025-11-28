# Plan de Migration TypeScript - Operis360

## Etat Actuel du Projet

| Type de fichier | Nombre | Statut |
|-----------------|--------|--------|
| `.js` | 8 | A migrer |
| `.jsx` | 148 | A migrer |
| `.ts` | 32 | Deja migre |
| `.tsx` | 30 | Deja migre |

**Total a migrer : 156 fichiers**

---

## Fichiers Deja Migres (TypeScript)

### Routes API (32 fichiers)
- `app/api/**/*.ts` - Toutes les routes API

### Pages Next.js (28 fichiers)
- `app/**/page.tsx` - Toutes les pages

### Configuration et Librairies (4 fichiers)
- `src/lib/auth.ts`
- `src/lib/prisma.ts`
- `src/lib/subscription.ts`
- `src/lib/AuthContext.tsx`

### Composants UI (1 fichier)
- `src/components/ui/card.tsx`

---

## Plan de Migration en 6 Phases

### Phase 1 : Configuration et Types de Base (Priorite: HAUTE)
**Duree estimee : 1-2 jours**

#### 1.1 Configuration TypeScript Stricte
```typescript
// tsconfig.json - Activer progressivement
{
  "compilerOptions": {
    "strict": true,           // Activer le mode strict
    "noImplicitAny": true,    // Pas de 'any' implicite
    "strictNullChecks": true  // Verification null
  }
}
```

#### 1.2 Creer les Types de Base
Fichiers a creer dans `src/types/` :

| Fichier | Description |
|---------|-------------|
| `index.ts` | Export central des types |
| `models.ts` | Types des modeles Prisma |
| `api.ts` | Types pour les reponses API |
| `forms.ts` | Types pour les formulaires |
| `components.ts` | Props des composants |

#### 1.3 Fichiers a migrer
- [ ] `src/api/api-client.js` → `src/api/api-client.ts`
- [ ] `src/api/base44Client.js` → `src/api/base44Client.ts`
- [ ] `src/utils/index.ts` (deja en TS, verifier les types)

---

### Phase 2 : Composants UI (Priorite: HAUTE)
**Duree estimee : 2-3 jours**

Ces composants sont utilises partout, les migrer en premier.

#### Fichiers a migrer (45 fichiers)

| Composant | Complexite |
|-----------|------------|
| `accordion.jsx` | Faible |
| `alert-dialog.jsx` | Moyenne |
| `alert.jsx` | Faible |
| `aspect-ratio.jsx` | Faible |
| `avatar.jsx` | Faible |
| `badge.jsx` | Faible |
| `breadcrumb.jsx` | Faible |
| `button.jsx` | Faible |
| `calendar.jsx` | Moyenne |
| `carousel.jsx` | Moyenne |
| `chart.jsx` | Elevee |
| `checkbox.jsx` | Faible |
| `collapsible.jsx` | Faible |
| `command.jsx` | Moyenne |
| `context-menu.jsx` | Moyenne |
| `dialog.jsx` | Moyenne |
| `drawer.jsx` | Moyenne |
| `dropdown-menu.jsx` | Moyenne |
| `form.jsx` | Elevee |
| `hover-card.jsx` | Faible |
| `input-otp.jsx` | Moyenne |
| `input.jsx` | Faible |
| `label.jsx` | Faible |
| `menubar.jsx` | Moyenne |
| `navigation-menu.jsx` | Moyenne |
| `pagination.jsx` | Moyenne |
| `popover.jsx` | Moyenne |
| `progress.jsx` | Faible |
| `radio-group.jsx` | Faible |
| `resizable.jsx` | Moyenne |
| `scroll-area.jsx` | Faible |
| `select.jsx` | Moyenne |
| `separator.jsx` | Faible |
| `sheet.jsx` | Moyenne |
| `sidebar.jsx` | Elevee |
| `skeleton.jsx` | Faible |
| `slider.jsx` | Faible |
| `sonner.jsx` | Faible |
| `switch.jsx` | Faible |
| `table.jsx` | Moyenne |
| `tabs.jsx` | Moyenne |
| `textarea.jsx` | Faible |
| `toast.jsx` | Moyenne |
| `toaster.jsx` | Moyenne |
| `toggle-group.jsx` | Faible |
| `toggle.jsx` | Faible |
| `tooltip.jsx` | Faible |
| `use-toast.jsx` | Moyenne |

---

### Phase 3 : Hooks et Utilitaires (Priorite: HAUTE)
**Duree estimee : 1 jour**

| Fichier | Nouveau nom |
|---------|-------------|
| `src/hooks/use-mobile.jsx` | `src/hooks/use-mobile.ts` |
| `src/components/utils/CurrencyFormatter.jsx` | `src/components/utils/CurrencyFormatter.tsx` |

---

### Phase 4 : Composants Metier (Priorite: MOYENNE)
**Duree estimee : 5-7 jours**

#### 4.1 Clients (2 fichiers)
- [ ] `ClientCard.jsx` → `ClientCard.tsx`
- [ ] `ClientForm.jsx` → `ClientForm.tsx`

#### 4.2 Fournisseurs (2 fichiers)
- [ ] `FournisseurCard.jsx` → `FournisseurCard.tsx`
- [ ] `FournisseurForm.jsx` → `FournisseurForm.tsx`

#### 4.3 Produits (2 fichiers)
- [ ] `ProduitCard.jsx` → `ProduitCard.tsx`
- [ ] `ProduitForm.jsx` → `ProduitForm.tsx`

#### 4.4 Documents (11 fichiers)
- [ ] `DeleteConfirmModal.jsx`
- [ ] `DevisList.jsx`
- [ ] `DocumentForm.jsx`
- [ ] `DocumentPreview.jsx`
- [ ] `DocumentViewer.jsx`
- [ ] `FacturesList.jsx`
- [ ] `templates/ClassiquePro.jsx`
- [ ] `templates/CreatifColore.jsx`
- [ ] `templates/ElegantPremium.jsx`
- [ ] `templates/ModerneMinimal.jsx`
- [ ] `templates/SimpleCompact.jsx`

#### 4.5 Paiements (3 fichiers)
- [ ] `PaiementForm.jsx`
- [ ] `PaiementsList.jsx`
- [ ] `PaiementsStats.jsx`

#### 4.6 Achats (10 fichiers)
- [ ] `AchatForm.jsx`
- [ ] `AchatsList.jsx`
- [ ] `AlertesStock.jsx`
- [ ] `DepensesChart.jsx`
- [ ] `FacturesFournisseursEnAttente.jsx`
- [ ] `PaiementFournisseurForm.jsx`
- [ ] `PaiementsFournisseursList.jsx`
- [ ] `PaiementsFournisseursStats.jsx`
- [ ] `RepartitionCategorieAchats.jsx`
- [ ] `TopFournisseursAchats.jsx`

#### 4.7 Emprunts (5 fichiers)
- [ ] `Echeancier.jsx`
- [ ] `EmpruntCard.jsx`
- [ ] `EmpruntForm.jsx`
- [ ] `HistoriquePaiements.jsx`
- [ ] `PaiementEmpruntDialog.jsx`

#### 4.8 Stock (5 fichiers)
- [ ] `MouvementStockForm.jsx`
- [ ] `MouvementsRecents.jsx`
- [ ] `StockDashboard.jsx`
- [ ] `StockList.jsx`
- [ ] `StockStats.jsx`

#### 4.9 Dashboard (6 fichiers)
- [ ] `ClassificationABC.jsx`
- [ ] `EvolutionChart.jsx`
- [ ] `Filtres.jsx`
- [ ] `KPICard.jsx`
- [ ] `RepartitionCategorie.jsx`
- [ ] `TopFournisseurs.jsx`

#### 4.10 Finances (3 fichiers)
- [ ] `FluxTresorerie.jsx`
- [ ] `RecettesDepensesChart.jsx`
- [ ] `TresorerieChart.jsx`

#### 4.11 Ventes (5 fichiers)
- [ ] `CAChart.jsx`
- [ ] `FacturesEnAttente.jsx`
- [ ] `StatutDevis.jsx`
- [ ] `TopClients.jsx`
- [ ] `TopProduits.jsx`

#### 4.12 Production (8 fichiers)
- [ ] `ProductionForm.jsx`
- [ ] `ProductionsChart.jsx`
- [ ] `ProductionsList.jsx`
- [ ] `ProductionsRecentes.jsx`
- [ ] `ProductionsStats.jsx`
- [ ] `RecetteCard.jsx`
- [ ] `RecetteForm.jsx`
- [ ] `TopProduitsProduction.jsx`

#### 4.13 Analyse (3 fichiers)
- [ ] `AnalyseFournisseurs.jsx`
- [ ] `EconomiesPotentielles.jsx`
- [ ] `RecommendationCard.jsx`

#### 4.14 Import (3 fichiers)
- [ ] `ColumnMapping.jsx`
- [ ] `FileUploadZone.jsx`
- [ ] `PreviewTable.jsx`

#### 4.15 Integrations (2 fichiers)
- [ ] `FedaPayIntegration.jsx`
- [ ] `WhatsAppIntegration.jsx`

#### 4.16 Depenses (1 fichier)
- [ ] `DepensesList.jsx`

#### 4.17 Auth (1 fichier)
- [ ] `PhoneSelector.jsx`

#### 4.18 Premium (1 fichier)
- [ ] `FeatureBadge.jsx`

#### 4.19 Autres (1 fichier)
- [ ] `UserNotRegisteredError.jsx`

---

### Phase 5 : Views (Pages) (Priorite: MOYENNE)
**Duree estimee : 3-4 jours**

| Fichier | Complexite |
|---------|------------|
| `Abonnement.jsx` | Moyenne |
| `AchatsDashboard.jsx` | Elevee |
| `AchatsDepenses.jsx` | Elevee |
| `CGU.jsx` | Faible |
| `Checkout.jsx` | Moyenne |
| `Clients.jsx` | Moyenne |
| `Configuration.jsx` | Elevee |
| `Documents.jsx` | Elevee |
| `Emprunts.jsx` | Moyenne |
| `Fournisseurs.jsx` | Moyenne |
| `GestionUtilisateurs.jsx` | Moyenne |
| `HomePage.jsx` | Faible |
| `Import.jsx` | Elevee |
| `Login.jsx` | Moyenne |
| `Paiements.jsx` | Moyenne |
| `PaymentSuccess.jsx` | Faible |
| `PendingActivation.jsx` | Faible |
| `Pricing.jsx` | Moyenne |
| `Produits.jsx` | Moyenne |
| `Stock.jsx` | Moyenne |
| `TableauBordGeneral.jsx` | Elevee |
| `Tresorerie.jsx` | Elevee |
| `VentesDashboard.jsx` | Elevee |

---

### Phase 6 : Layout et Finalisation (Priorite: BASSE)
**Duree estimee : 1 jour**

- [ ] `src/Layout.jsx` → `src/Layout.tsx`
- [ ] `eslint.config.js` → `eslint.config.ts` (optionnel)
- [ ] `postcss.config.js` (garder en JS)

---

## Types a Creer

### src/types/models.ts
```typescript
// Types bases sur le schema Prisma
export interface User {
  id: string;
  name: string | null;
  email: string;
  role: string;
  subscriptionStatus: string;
  subscriptionPlan: string | null;
}

export interface Client {
  id: string;
  nom: string;
  email: string | null;
  telephone: string | null;
  adresse: string | null;
  created_by: string;
  created_date: Date;
  updated_at: Date;
}

export interface Produit {
  id: string;
  nom: string;
  description: string | null;
  prix_vente: number | null;
  prix_achat: number | null;
  categorie: string | null;
  unite: string | null;
  stock_actuel: number | null;
  stock_minimum: number | null;
  tva: number | null;
  actif: boolean;
  created_by: string;
}

export interface Facture {
  id: string;
  numero: string;
  client_id: string;
  date_emission: Date;
  date_echeance: Date | null;
  montant_total: number;
  montant_paye: number | null;
  statut: string;
  notes: string | null;
  items: string;
  created_by: string;
}

export interface Devis {
  id: string;
  numero: string;
  client_id: string;
  date_emission: Date;
  date_validite: Date | null;
  montant_total: number;
  statut: string;
  notes: string | null;
  items: string;
  created_by: string;
}

export interface Fournisseur {
  id: string;
  nom: string;
  email: string | null;
  telephone: string | null;
  adresse: string | null;
  created_by: string;
}

export interface Configuration {
  id: string;
  cle: string;
  nom_entreprise: string | null;
  email: string | null;
  telephone: string | null;
  adresse: string | null;
  pays: string | null;
  logo_url: string | null;
  devise: string | null;
  tva: number | null;
  rccm: string | null;
  ifu: string | null;
  seuil_alerte_stock: number | null;
  created_by: string;
}

// Types derives pour le formulaire
export interface ConfigurationForm extends Configuration {
  nom_commerce: string | null;
  symbole_devise: string | null;
  taux_tva_defaut: number | null;
}
```

### src/types/api.ts
```typescript
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  details?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface CrudClient<T> {
  list: () => Promise<T[]>;
  filter: (query: Record<string, string>) => Promise<T[]>;
  create: (data: Partial<T>) => Promise<T>;
  update: (id: string, data: Partial<T>) => Promise<T>;
  delete: (id: string) => Promise<{ message: string }>;
}
```

### src/types/components.ts
```typescript
import { ReactNode } from 'react';

export interface BaseProps {
  className?: string;
  children?: ReactNode;
}

export interface FormProps<T> {
  initialData?: T;
  onSubmit: (data: T) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export interface ListProps<T> {
  items: T[];
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  isLoading?: boolean;
}

export interface CardProps<T> {
  item: T;
  onEdit?: () => void;
  onDelete?: () => void;
}
```

---

## Ordre de Migration Recommande

```
Phase 1 (Semaine 1)
├── Configuration TypeScript
├── Types de base
└── API Client

Phase 2 (Semaine 1-2)
├── Composants UI simples (button, input, label...)
└── Composants UI complexes (form, table, sidebar...)

Phase 3 (Semaine 2)
├── Hooks
└── Utilitaires

Phase 4 (Semaine 2-4)
├── Composants Clients/Fournisseurs
├── Composants Documents
├── Composants Paiements
├── Composants Achats
├── Composants Stock
├── Composants Dashboard
└── Autres composants

Phase 5 (Semaine 4-5)
├── Views principales
└── Views secondaires

Phase 6 (Semaine 5)
├── Layout
└── Finalisation et tests
```

---

## Commandes Utiles

```bash
# Verifier les erreurs TypeScript
npx tsc --noEmit

# Migrer un fichier (renommer)
git mv src/components/ui/button.jsx src/components/ui/button.tsx

# Regenerer les types Prisma
npx prisma generate

# Lancer le lint
npm run lint
```

---

## Bonnes Pratiques

1. **Migrer par module** : Migrer tous les fichiers d'un module avant de passer au suivant
2. **Tester apres chaque migration** : S'assurer que l'application fonctionne
3. **Commencer par les fichiers sans dependances** : UI components d'abord
4. **Utiliser `any` temporairement** si necessaire, puis affiner les types
5. **Creer une branche par phase** : `feature/ts-migration-phase-1`, etc.

---

## Estimation Totale

| Phase | Fichiers | Duree estimee |
|-------|----------|---------------|
| Phase 1 | 3 | 1-2 jours |
| Phase 2 | 45 | 2-3 jours |
| Phase 3 | 2 | 1 jour |
| Phase 4 | 70 | 5-7 jours |
| Phase 5 | 23 | 3-4 jours |
| Phase 6 | 2 | 1 jour |
| **Total** | **145** | **13-18 jours** |

---

## Prochaine Etape

Creer une branche `feature/ts-migration-phase-1` et commencer par :
1. Creer le dossier `src/types/`
2. Definir les types de base
3. Migrer `api-client.js` et `base44Client.js`

