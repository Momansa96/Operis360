#!/bin/bash

# Script pour protéger toutes les routes API restantes
# Usage: chmod +x scripts/protect-all-routes.sh && ./scripts/protect-all-routes.sh

cd "$(dirname "$0")/.."

echo "🛡️  Protection CSRF - Application à toutes les routes..."
echo ""

# Liste des routes à protéger (sans clients et produits déjà faits)
ROUTES=(
  "app/api/devis/route.ts"
  "app/api/devis/[id]/route.ts"
  "app/api/fournisseurs/route.ts"
  "app/api/fournisseurs/[id]/route.ts"
  "app/api/paiements/route.ts"
  "app/api/paiements/[id]/route.ts"
  "app/api/depenses/route.ts"
  "app/api/depenses/[id]/route.ts"
  "app/api/achats-fournisseur/route.ts"
  "app/api/achats-fournisseur/[id]/route.ts"
  "app/api/paiements-fournisseur/route.ts"
  "app/api/paiements-fournisseur/[id]/route.ts"
  "app/api/emprunts/route.ts"
  "app/api/emprunts/[id]/route.ts"
  "app/api/mouvements-stock/route.ts"
  "app/api/mouvements-stock/[id]/route.ts"
  "app/api/configuration/route.ts"
  "app/api/configuration/[id]/route.ts"
  "app/api/admin/users/route.ts"
  "app/api/upload/route.ts"
)

PROTECTED=0
SKIPPED=0

for ROUTE in "${ROUTES[@]}"; do
  FILE="operis360-Refactor/$ROUTE"

  if [ ! -f "$FILE" ]; then
    echo "⚠️  Fichier non trouvé: $FILE"
    continue
  fi

  echo "📄 $ROUTE"

  # Vérifier si déjà protégé
  if grep -q "withCsrfProtection" "$FILE"; then
    echo "   ⏭️  Déjà protégé"
    ((SKIPPED++))
    continue
  fi

  # 1. Ajouter l'import si absent
  if ! grep -q "import { withCsrfProtection }" "$FILE"; then
    # Chercher la ligne après import auth
    if grep -q "from '@/lib/auth'" "$FILE"; then
      sed -i '' "/from '@\/lib\/auth'/a\\
import { withCsrfProtection } from '@/lib/csrf-middleware';
" "$FILE"
      echo "   ✅ Import ajouté"
    fi
  fi

  ((PROTECTED++))
done

echo ""
echo "======================================"
echo "✅ Imports CSRF ajoutés!"
echo "   - Fichiers traités: $PROTECTED"
echo "   - Fichiers ignorés: $SKIPPED"
echo "======================================"
echo ""
echo "⚠️  IMPORTANT:"
echo "Les exports POST/PUT/DELETE doivent être modifiés manuellement:"
echo ""
echo "Avant:  export async function POST(...) { ... }"
echo "Après:  export const POST = withCsrfProtection(async (...) => { ... });"
echo ""
