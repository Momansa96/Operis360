# Base44 App

## Commandes
npm run dev          # Serveur de développement
npm run build        # Build production (avec Prisma generate)
npm run start        # Serveur production
npm run lint         # ESLint
npm run lint:fix     # Fix automatique
npm run typecheck    # Vérification TypeScript

npx prisma migrate dev --name init

## En cours / À faire
🟡 Migration complète TypeScript (fichiers .jsx → .tsx)
🟡 Modules incomplets : Production, Analyse, Affiliation
🟡 Upload de fichiers (AWS S3/Cloudinary)
🟡 Génération PDF serveur
🟡 Emails transactionnels
🟡 Multi-tenancy (organizations)
🟡 Tests E2E
🟡 Déploiement production