#!/bin/bash

# Script pour ajouter automatiquement la protection CSRF à toutes les routes API
# Usage: ./scripts/add-csrf-protection.sh

set -e

echo "🛡️  Ajout de la protection CSRF aux routes API..."

# Liste des fichiers de routes API (exclure auth et csrf)
API_ROUTES=$(find operis360-Refactor/app/api -name "route.ts" ! -path "*/auth/*" ! -path "*/csrf/*" -type f)

PROTECTED_COUNT=0
SKIPPED_COUNT=0

for ROUTE_FILE in $API_ROUTES; do
  echo "Traitement de: $ROUTE_FILE"

  # Vérifier si le fichier contient déjà l'import CSRF
  if grep -q "withCsrfProtection" "$ROUTE_FILE"; then
    echo "  ⏭️  Déjà protégé, ignoré"
    ((SKIPPED_COUNT++))
    continue
  fi

  # 1. Ajouter l'import si nécessaire
  if ! grep -q "import { withCsrfProtection }" "$ROUTE_FILE"; then
    # Trouver la ligne après les derniers imports
    sed -i '' "/import.*from.*@\/lib\/auth/a\\
import { withCsrfProtection } from '@/lib/csrf-middleware';
" "$ROUTE_FILE"
    echo "  ✅ Import ajouté"
  fi

  ((PROTECTED_COUNT++))
done

echo ""
echo "✅ Protection CSRF ajoutée!"
echo "   - Fichiers protégés: $PROTECTED_COUNT"
echo "   - Fichiers ignorés: $SKIPPED_COUNT"
echo ""
echo "⚠️  ATTENTION: Les exports doivent être modifiés manuellement:"
echo "   export async function POST(...) => export const POST = withCsrfProtection(async (...) => { ... });"
