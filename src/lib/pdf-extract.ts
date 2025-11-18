import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Extract text from PDF using command-line pdftotext if available
 */
async function extractWithPDFToText(filePath: string): Promise<string> {
  try {
    const outputPath = filePath.replace('.pdf', '.txt');
    await execAsync(`pdftotext "${filePath}" "${outputPath}"`);
    const { readFileSync } = await import('fs');
    const text = readFileSync(outputPath, 'utf-8');
    unlinkSync(outputPath);
    return text;
  } catch (error) {
    throw new Error('pdftotext not available or failed');
  }
}

/**
 * Extract text from PDF buffer
 * Uses multiple fallback strategies
 */
export async function extractTextFromPDFBuffer(buffer: Buffer): Promise<string> {
  let tempFilePath: string | null = null;
  
  try {
    console.log('=== EXTRACTION PDF AVEC MULTIPLES STRATEGIES ===');
    console.log('Taille du buffer:', buffer.length);
    
    // Créer un fichier temporaire
    const tempFileName = `pdf-${Date.now()}-${Math.random().toString(36).substring(7)}.pdf`;
    tempFilePath = join(tmpdir(), tempFileName);
    writeFileSync(tempFilePath, buffer);
    console.log('Fichier temporaire créé:', tempFilePath);
    
    // Stratégie 1: Essayer pdftotext (commande système)
    try {
      console.log('Stratégie 1: Tentative avec pdftotext...');
      const text = await extractWithPDFToText(tempFilePath);
      if (text && text.trim().length > 0) {
        console.log('✅ Extraction pdftotext réussie:', text.length, 'caractères');
        return text.trim();
      }
    } catch (e) {
      console.log('pdftotext non disponible ou échec:', e instanceof Error ? e.message : 'Unknown');
    }
    
    // Stratégie 2: pdf-parse (simple import require)
    try {
      console.log('Stratégie 2: Tentative avec pdf-parse...');
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const pdf = require('pdf-parse');
      const data = await pdf(buffer);
      if (data.text && data.text.trim().length > 0) {
        console.log('✅ Extraction pdf-parse réussie:', data.text.length, 'caractères');
        return data.text.trim();
      }
    } catch (e) {
      console.log('pdf-parse échec:', e instanceof Error ? e.message : 'Unknown');
    }
    
    // Stratégie 3: Texte par défaut si tout échoue
    console.warn('⚠️ Toutes les stratégies d\'extraction ont échoué');
    console.warn('Le PDF pourrait être:');
    console.warn('- Une image scannée (nécessite OCR)');
    console.warn('- Un PDF protégé ou chiffré');
    console.warn('- Un format non standard');
    
    return '';
  } catch (error) {
    console.error('❌ Erreur critique extraction PDF:', error);
    return '';
  } finally {
    // Nettoyer le fichier temporaire
    if (tempFilePath) {
      try {
        unlinkSync(tempFilePath);
        console.log('Fichier temporaire supprimé');
      } catch (cleanupError) {
        // Ignorer les erreurs de nettoyage
      }
    }
  }
}

