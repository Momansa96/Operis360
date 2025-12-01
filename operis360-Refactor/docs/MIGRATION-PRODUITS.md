# 🚀 Guide de Migration - Table Produits

## 📋 Résumé

Cette migration ajoute les champs manquants à la table `Produit` pour supporter :
- ✅ Statut actif/inactif
- ✅ Gestion complète du stock (initial, actuel, minimum)
- ✅ Prix de vente HT et TVA
- ✅ Alertes de stock

---

## 🔧 Instructions d'exécution

### **Étape 1 : Se connecter à Supabase**

1. Ouvrez votre projet sur [Supabase](https://app.supabase.com)
2. Allez dans **SQL Editor** (menu de gauche)
3. Cliquez sur **"New query"**

### **Étape 2 : Exécuter la migration**

1. **Copiez** tout le contenu du fichier `produits-migration.sql`
2. **Collez-le** dans l'éditeur SQL de Supabase
3. Cliquez sur **"Run"** (ou `Ctrl/Cmd + Enter`)

⏱️ **Temps estimé** : 5-10 secondes

### **Étape 3 : Vérifier le résultat**

Vous devriez voir un message de succès similaire à :
```
Success. No rows returned
```

---

## ✅ Vérification post-migration

### **Option 1 : Via Supabase UI**

1. Allez dans **Table Editor**
2. Sélectionnez la table `Produit`
3. Vérifiez que les nouvelles colonnes apparaissent :
   - `actif` (boolean)
   - `stock_initial` (numeric)
   - `stock_minimum` (numeric)
   - `stock` (numeric)
   - `prix_vente_ht` (numeric)
   - `tva` (numeric)

### **Option 2 : Via SQL**

Exécutez cette requête dans le SQL Editor :

```sql
SELECT column_name, data_type, column_default, is_nullable
FROM information_schema.columns
WHERE table_name = 'Produit'
ORDER BY ordinal_position;
```

---

## 📊 Champs ajoutés

| Champ | Type | Valeur par défaut | Description |
|-------|------|-------------------|-------------|
| `actif` | boolean | `true` | Produit visible dans le catalogue |
| `stock_initial` | numeric | `0` | Quantité initiale lors de la création |
| `stock` | numeric | `0` | Stock actuel (alias) |
| `stock_minimum` | numeric | `5` | Seuil d'alerte pour stock faible |
| `prix_vente_ht` | numeric | `NULL` | Prix de vente hors taxes |
| `tva` | numeric | `18` | Taux de TVA en pourcentage |

---

## 🔄 Migration des données existantes

La migration effectue automatiquement :

1. **Initialisation `stock_initial`** : Copie la valeur de `stock_actuel`
2. **Initialisation `stock`** : Copie la valeur de `stock_actuel`
3. **Initialisation `prix_vente_ht`** : Copie la valeur de `prix_vente` (si existe)
4. **Tous les produits sont actifs** : `actif = true` par défaut

---

## 🎯 Après la migration

### **Sur votre machine locale :**

1. **Synchroniser Prisma avec la DB** :
   ```bash
   npx prisma db pull
   ```

2. **Générer le client Prisma** :
   ```bash
   npx prisma generate
   ```

3. **Redémarrer le serveur Next.js** :
   ```bash
   npm run dev
   ```

---

## 📝 Changements dans le code

Le schéma Prisma a déjà été mis à jour dans `prisma/schema.prisma` :

```prisma
model Produit {
  // ... autres champs
  actif           Boolean   @default(true)
  stock_initial   Float?    @default(0)
  stock           Float?    @default(0)
  stock_minimum   Float?    @default(5)
  prix_vente_ht   Float?
  tva             Float?    @default(18)
  // ...
}
```

---

## ⚠️ Important

- ✅ Cette migration est **sûre** et **non destructive**
- ✅ Elle ne supprime aucune donnée existante
- ✅ Elle utilise `IF NOT EXISTS` pour éviter les erreurs si déjà exécutée
- ✅ Les index sont créés pour optimiser les performances
- ✅ Tous les produits existants restent **actifs** par défaut

---

## 🆘 En cas de problème

### **Erreur : "column already exists"**
➡️ Normal si la migration a déjà été exécutée. Pas de problème.

### **Erreur : "permission denied"**
➡️ Vérifiez que vous êtes connecté avec les droits administrateur sur Supabase.

### **Les changements ne s'affichent pas**
➡️ Exécutez `npx prisma db pull && npx prisma generate` puis redémarrez le serveur.

---

## 📞 Support

Si vous rencontrez des problèmes :
1. Vérifiez les logs dans Supabase SQL Editor
2. Exécutez la requête de vérification ci-dessus
3. Contactez le support si nécessaire

---

**Date de création** : 2025-01-23
**Version** : 1.0
**Auteur** : Claude Code Assistant