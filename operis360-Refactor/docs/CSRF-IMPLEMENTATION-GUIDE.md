# Guide d'Implémentation CSRF - Routes API

## ✅ Fichiers Déjà Protégés

- [x] `app/api/clients/route.ts` (POST)
- [x] `app/api/clients/[id]/route.ts` (PUT, DELETE)

## 📋 Fichiers à Protéger

### Routes Principales (Sans paramètres)

Pour chaque fichier, suivre ce pattern:

#### 1. Ajouter l'import

```typescript
import { withCsrfProtection } from '@/lib/csrf-middleware';
```

#### 2. Wrapper les exports POST/PUT/DELETE

**Avant:**
```typescript
export async function POST(request: NextRequest) {
  // ...
}
```

**Après:**
```typescript
export const POST = withCsrfProtection(async (request: NextRequest) => {
  // ...
});
```

### Liste des Fichiers

#### Produits
- [ ] `app/api/produits/route.ts` (POST)
- [ ] `app/api/produits/[id]/route.ts` (PUT, DELETE)

#### Fournisseurs
- [ ] `app/api/fournisseurs/route.ts` (POST)
- [ ] `app/api/fournisseurs/[id]/route.ts` (PUT, DELETE)

#### Factures
- [ ] `app/api/factures/route.ts` (POST)
- [ ] `app/api/factures/[id]/route.ts` (PUT, DELETE)

#### Devis
- [ ] `app/api/devis/route.ts` (POST)
- [ ] `app/api/devis/[id]/route.ts` (PUT, DELETE)

#### Paiements
- [ ] `app/api/paiements/route.ts` (POST)
- [ ] `app/api/paiements/[id]/route.ts` (PUT, DELETE)

#### Dépenses
- [ ] `app/api/depenses/route.ts` (POST)
- [ ] `app/api/depenses/[id]/route.ts` (PUT, DELETE)

#### Achats Fournisseur
- [ ] `app/api/achats-fournisseur/route.ts` (POST)
- [ ] `app/api/achats-fournisseur/[id]/route.ts` (PUT, DELETE)

#### Paiements Fournisseur
- [ ] `app/api/paiements-fournisseur/route.ts` (POST)
- [ ] `app/api/paiements-fournisseur/[id]/route.ts` (PUT, DELETE)

#### Emprunts
- [ ] `app/api/emprunts/route.ts` (POST)
- [ ] `app/api/emprunts/[id]/route.ts` (PUT, DELETE)

#### Mouvements Stock
- [ ] `app/api/mouvements-stock/route.ts` (POST)
- [ ] `app/api/mouvements-stock/[id]/route.ts` (PUT, DELETE)

#### Configuration
- [ ] `app/api/configuration/route.ts` (POST)
- [ ] `app/api/configuration/[id]/route.ts` (PUT, DELETE)

#### Admin
- [ ] `app/api/admin/users/route.ts` (POST, PUT, DELETE)

#### Upload
- [ ] `app/api/upload/route.ts` (POST)

## ⚠️ Routes Exemptées (NE PAS PROTÉGER)

- ❌ `app/api/auth/**/*` - NextAuth gère sa propre sécurité
- ❌ `app/api/csrf/route.ts` - Route de génération de tokens

## 🔄 Pattern pour Routes avec Params

**Avant:**
```typescript
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  // ...
}
```

**Après:**
```typescript
export const PUT = withCsrfProtection(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  // ...
});
```

## ✅ Vérification

Après modification, vérifier:

1. **Import présent**: `import { withCsrfProtection } from '@/lib/csrf-middleware';`
2. **POST protégé**: `export const POST = withCsrfProtection(...)`
3. **PUT protégé**: `export const PUT = withCsrfProtection(...)`
4. **DELETE protégé**: `export const DELETE = withCsrfProtection(...)`
5. **GET NON protégé**: `export async function GET(...)` (reste inchangé)

## 🧪 Tests

Après protection:

```bash
# Tester une requête POST sans token (doit échouer 403)
curl -X POST http://localhost:3000/api/clients \
  -H "Content-Type: application/json" \
  -d '{"nom":"Test"}' \
  --cookie "session=..."

# Tester une requête POST avec token (doit réussir)
curl -X POST http://localhost:3000/api/clients \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: your-token" \
  -d '{"nom":"Test"}' \
  --cookie "session=...;csrf-token=your-token"
```

## 📝 Notes

- Les routes GET/HEAD/OPTIONS ne nécessitent PAS de protection (lecture seule)
- Seules les méthodes mutantes (POST/PUT/DELETE/PATCH) doivent être protégées
- Le middleware vérifie automatiquement le token pour ces méthodes
- En cas d'erreur 403 avec code CSRF_TOKEN_INVALID, le client retry automatiquement avec un token rafraîchi
