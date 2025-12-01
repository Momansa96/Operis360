# 🧪 Tests de la Protection CSRF

## ✅ Checklist de Validation

### 1. Tests de Génération de Token

**Test 1.1 - Génération initiale**
```bash
curl http://localhost:3000/api/csrf
```

**Résultat attendu :**
```json
{
  "token": "550e8400-e29b-41d4-a716-446655440000",
  "expiresIn": 86400,
  "message": "CSRF token generated successfully"
}
```

**Vérification :**
- [x] Status Code: 200
- [x] Token présent dans la réponse
- [x] Cookie `csrf-token` défini (vérifier dans les headers de réponse)

---

### 2. Tests de Requêtes Sans Token

**Test 2.1 - POST sans token CSRF (doit échouer)**
```bash
# D'abord se connecter pour avoir une session
curl -X POST http://localhost:3000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@operis360.com","password":"password"}' \
  -c cookies.txt

# Ensuite essayer de créer un client sans token CSRF
curl -X POST http://localhost:3000/api/clients \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{"nom":"Test Client"}'
```

**Résultat attendu :**
```json
{
  "error": "CSRF token validation failed",
  "message": "Invalid or missing CSRF token. Please refresh the page and try again.",
  "code": "CSRF_TOKEN_INVALID"
}
```

**Vérification :**
- [x] Status Code: 403 Forbidden
- [x] Code d'erreur: CSRF_TOKEN_INVALID
- [x] Requête refusée

---

### 3. Tests de Requêtes Avec Token Valide

**Test 3.1 - POST avec token CSRF (doit réussir)**
```bash
# 1. Obtenir un token CSRF
CSRF_TOKEN=$(curl -s http://localhost:3000/api/csrf \
  -c cookies.txt \
  | jq -r '.token')

echo "Token CSRF: $CSRF_TOKEN"

# 2. Utiliser le token pour créer un client
curl -X POST http://localhost:3000/api/clients \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: $CSRF_TOKEN" \
  -b cookies.txt \
  -d '{"nom":"Test Client Valid","email":"test@example.com"}'
```

**Résultat attendu :**
```json
{
  "id": "...",
  "nom": "Test Client Valid",
  "email": "test@example.com",
  "created_date": "...",
  ...
}
```

**Vérification :**
- [x] Status Code: 201 Created
- [x] Client créé avec succès
- [x] Données retournées correctement

---

### 4. Tests de Token Invalide

**Test 4.1 - POST avec mauvais token (doit échouer)**
```bash
curl -X POST http://localhost:3000/api/clients \
  -H "Content-Type: application/json" \
  -H "X-CSRF-Token: invalid-token-12345" \
  -b cookies.txt \
  -d '{"nom":"Test Client"}'
```

**Résultat attendu :**
```json
{
  "error": "CSRF token validation failed",
  "code": "CSRF_TOKEN_INVALID"
}
```

**Vérification :**
- [x] Status Code: 403
- [x] Requête refusée

---

### 5. Tests des Routes Exemptées

**Test 5.1 - Routes Auth (ne doivent PAS nécessiter de token)**
```bash
# Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

**Résultat attendu :**
- [x] Status Code: 200 ou 201
- [x] Pas d'erreur CSRF
- [x] Inscription réussie

---

**Test 5.2 - Route CSRF (ne doit PAS nécessiter de token)**
```bash
curl -X POST http://localhost:3000/api/csrf
```

**Résultat attendu :**
- [x] Status Code: 200
- [x] Nouveau token généré

---

### 6. Tests des Méthodes GET (ne nécessitent PAS de token)

**Test 6.1 - GET clients (ne doit PAS nécessiter de token)**
```bash
curl http://localhost:3000/api/clients \
  -b cookies.txt
```

**Résultat attendu :**
- [x] Status Code: 200
- [x] Liste des clients retournée
- [x] Pas d'erreur CSRF

---

### 7. Tests du Retry Automatique

**Test 7.1 - Vérifier le retry côté client**

Dans la console du navigateur:
```javascript
// 1. Invalider le token côté client
localStorage.removeItem('csrf-token');

// 2. Faire une requête via le client API
const response = await fetch('/api/clients', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nom: 'Test Retry' })
});

console.log(response.status); // Doit être 200/201 après retry
```

**Vérification :**
- [x] Premier appel échoue (403)
- [x] Token automatiquement rafraîchi
- [x] Deuxième appel réussit
- [x] Log dans console: "[CSRF] Token expired or invalid, refreshing and retrying..."

---

### 8. Tests d'Intégration dans l'Application

**Test 8.1 - Workflow complet**

1. Ouvrir l'application: `http://localhost:3000`
2. Se connecter
3. Créer un client
4. Modifier un client
5. Supprimer un client

**Vérification :**
- [x] Toutes les opérations fonctionnent
- [x] Pas d'erreurs 403 inattendues
- [x] Token CSRF présent dans les requêtes (vérifier DevTools > Network > Headers)

---

**Test 8.2 - Déconnexion et reconnexion**

1. Se connecter
2. Vérifier que le token CSRF est chargé (DevTools > Application > Cookies)
3. Se déconnecter
4. Vérifier que le cache CSRF est invalidé
5. Se reconnecter
6. Vérifier qu'un nouveau token est généré

**Vérification :**
- [x] Token présent après connexion
- [x] Token invalidé après déconnexion
- [x] Nouveau token après reconnexion

---

## 🔧 Tests Techniques

### Test de Sécurité 1 - Constant-Time Comparison

Vérifier que la comparaison de tokens utilise bien un algorithme constant-time pour éviter les timing attacks.

```typescript
// Dans src/lib/csrf.ts
// La fonction validateCsrfToken utilise une comparaison constant-time
// Vérifier manuellement le code
```

**Vérification :**
- [x] Fonction utilise une boucle qui compare tous les caractères
- [x] Pas de `return false` prématuré

---

### Test de Sécurité 2 - Cookie Flags

Vérifier que les cookies CSRF ont les bons flags de sécurité:

```bash
curl -v http://localhost:3000/api/csrf 2>&1 | grep -i "set-cookie"
```

**Résultat attendu :**
```
Set-Cookie: csrf-token=...; Path=/; HttpOnly; SameSite=Lax; Secure (en production)
```

**Vérification :**
- [x] httpOnly: true
- [x] sameSite: lax
- [x] secure: true (en production uniquement)
- [x] path: /

---

## 📊 Résultats des Tests

| Test | Status | Notes |
|------|--------|-------|
| Génération de token | ⏳ | À tester |
| POST sans token | ⏳ | À tester |
| POST avec token valide | ⏳ | À tester |
| POST avec token invalide | ⏳ | À tester |
| Routes auth exemptées | ⏳ | À tester |
| Méthodes GET | ⏳ | À tester |
| Retry automatique | ⏳ | À tester |
| Workflow complet | ⏳ | À tester |
| Cookies sécurisés | ⏳ | À tester |

**Légende:**
- ✅ Passé
- ❌ Échoué
- ⏳ À tester
- ⚠️ Avertissement

---

## 🐛 Dépannage

### Erreur: "CSRF token validation failed"

**Cause possible:**
- Cookie CSRF manquant ou expiré
- Token non envoyé dans le header
- Mismatch entre cookie et header

**Solution:**
1. Vérifier que le cookie `csrf-token` est présent
2. Vérifier que le header `X-CSRF-Token` est envoyé
3. Rafraîchir la page pour obtenir un nouveau token

---

### Erreur: "Failed to fetch CSRF token"

**Cause possible:**
- Route `/api/csrf` inaccessible
- Problème réseau

**Solution:**
1. Vérifier que le serveur est démarré
2. Tester manuellement: `curl http://localhost:3000/api/csrf`
3. Vérifier les logs serveur

---

## 🚀 Démarrer les Tests

```bash
# 1. Démarrer le serveur
cd operis360-Refactor
npm run dev

# 2. Dans un autre terminal, lancer les tests
chmod +x scripts/test-csrf.sh
./scripts/test-csrf.sh
```
