#!/usr/bin/env node

/**
 * Script pour ajouter automatiquement la protection CSRF à toutes les routes API
 *
 * Ce script:
 * 1. Ajoute l'import de withCsrfProtection
 * 2. Wrappe les exports POST, PUT, DELETE, PATCH avec withCsrfProtection
 *
 * Usage: node scripts/apply-csrf-protection.js
 */

const fs = require('fs');
const path = require('path');

// Fichiers à exclure
const EXCLUDED_PATHS = [
  '/auth/',
  '/csrf/',
];

// Trouver tous les fichiers route.ts
function findRouteFiles(dir) {
  const files = [];

  function walk(directory) {
    const items = fs.readdirSync(directory);

    for (const item of items) {
      const fullPath = path.join(directory, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        walk(fullPath);
      } else if (item === 'route.ts') {
        // Vérifier si le chemin doit être exclu
        const shouldExclude = EXCLUDED_PATHS.some(excluded => fullPath.includes(excluded));
        if (!shouldExclude) {
          files.push(fullPath);
        }
      }
    }
  }

  walk(dir);
  return files;
}

// Ajouter l'import si nécessaire
function addCsrfImport(content) {
  if (content.includes('withCsrfProtection')) {
    return { content, added: false };
  }

  // Trouver la dernière ligne d'import depuis @/lib
  const libImportRegex = /import.*from ['"]@\/lib\/[^'"]+['"]/g;
  const matches = [...content.matchAll(libImportRegex)];

  if (matches.length === 0) {
    // Pas d'imports @/lib trouvés, ajouter après les imports Next.js
    const nextImportRegex = /import.*from ['"]next\/server['"]/;
    const match = content.match(nextImportRegex);

    if (match) {
      const insertIndex = content.indexOf(match[0]) + match[0].length;
      return {
        content: content.slice(0, insertIndex) +
                 "\nimport { withCsrfProtection } from '@/lib/csrf-middleware';" +
                 content.slice(insertIndex),
        added: true
      };
    }
  } else {
    // Insérer après le dernier import @/lib
    const lastMatch = matches[matches.length - 1];
    const insertIndex = content.indexOf(lastMatch[0]) + lastMatch[0].length;

    return {
      content: content.slice(0, insertIndex) +
               "\nimport { withCsrfProtection } from '@/lib/csrf-middleware';" +
               content.slice(insertIndex),
      added: true
    };
  }

  return { content, added: false };
}

// Protéger les exports de méthodes mutantes
function protectMutatingMethods(content) {
  const methods = ['POST', 'PUT', 'DELETE', 'PATCH'];
  let modified = false;

  for (const method of methods) {
    // Pattern: export async function METHOD(
    const asyncFunctionPattern = new RegExp(
      `export\\s+async\\s+function\\s+${method}\\s*\\(`,
      'g'
    );

    // Pattern: export const METHOD = withCsrfProtection(
    const alreadyProtected = new RegExp(
      `export\\s+const\\s+${method}\\s*=\\s*withCsrfProtection`,
      'g'
    );

    // Ne pas protéger si déjà protégé
    if (alreadyProtected.test(content)) {
      continue;
    }

    // Trouver la fonction à protéger
    const matches = [...content.matchAll(asyncFunctionPattern)];

    for (const match of matches) {
      const startIndex = content.indexOf(match[0]);

      // Trouver la fin de la fonction (accolade fermante au même niveau)
      let braceCount = 0;
      let inFunction = false;
      let endIndex = startIndex;

      for (let i = startIndex; i < content.length; i++) {
        const char = content[i];

        if (char === '{') {
          braceCount++;
          inFunction = true;
        } else if (char === '}') {
          braceCount--;
          if (inFunction && braceCount === 0) {
            endIndex = i + 1;
            break;
          }
        }
      }

      if (endIndex > startIndex) {
        const functionCode = content.substring(startIndex, endIndex);

        // Extraire le corps de la fonction (tout sauf "export async function METHOD")
        const bodyStart = functionCode.indexOf('(');
        const params = functionCode.substring(bodyStart);

        // Construire le nouveau code avec protection CSRF
        const newCode = `export const ${method} = withCsrfProtection(async ${params};`;

        // Remplacer
        content = content.substring(0, startIndex) + newCode + content.substring(endIndex);
        modified = true;
      }
    }
  }

  return { content, modified };
}

// Traiter un fichier
function processFile(filePath) {
  console.log(`\n📄 Traitement: ${filePath}`);

  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // 1. Ajouter l'import
  const importResult = addCsrfImport(content);
  content = importResult.content;

  if (importResult.added) {
    console.log('  ✅ Import ajouté');
    changed = true;
  } else {
    console.log('  ⏭️  Import déjà présent');
  }

  // 2. Protéger les méthodes mutantes
  const protectResult = protectMutatingMethods(content);
  content = protectResult.content;

  if (protectResult.modified) {
    console.log('  ✅ Méthodes protégées');
    changed = true;
  } else {
    console.log('  ⏭️  Méthodes déjà protégées ou aucune méthode mutante');
  }

  // 3. Sauvegarder si modifié
  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('  💾 Fichier sauvegardé');
    return true;
  }

  return false;
}

// Main
function main() {
  console.log('🛡️  Application de la protection CSRF...\n');

  const appApiDir = path.join(process.cwd(), 'operis360-Refactor', 'app', 'api');

  if (!fs.existsSync(appApiDir)) {
    console.error('❌ Répertoire app/api non trouvé');
    process.exit(1);
  }

  const routeFiles = findRouteFiles(appApiDir);

  console.log(`📋 ${routeFiles.length} fichiers trouvés\n`);

  let modifiedCount = 0;
  let skippedCount = 0;

  for (const file of routeFiles) {
    const wasModified = processFile(file);
    if (wasModified) {
      modifiedCount++;
    } else {
      skippedCount++;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('✅ Protection CSRF appliquée!');
  console.log(`   - Fichiers modifiés: ${modifiedCount}`);
  console.log(`   - Fichiers ignorés: ${skippedCount}`);
  console.log('='.repeat(60));
  console.log('\n⚠️  IMPORTANT: Vérifiez les fichiers modifiés et testez l\'application!');
}

main();
