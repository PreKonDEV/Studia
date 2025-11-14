import { NextRequest, NextResponse } from 'next/server';
import mammoth from 'mammoth';
import puppeteer from 'puppeteer';
import jsPDF from 'jspdf';

// Fonction utilitaire pour créer un PDF d'erreur
function createErrorPDF(fileName: string, errorMessage: string): Buffer {
  const pdf = new jsPDF();
  pdf.setFontSize(16);
  pdf.setFont("helvetica", "bold");
  pdf.text('Erreur de conversion', 20, 30);
  
  pdf.setFontSize(12);
  pdf.setFont("helvetica", "normal");
  pdf.text(`Fichier: ${fileName}`, 20, 50);
  pdf.text(`Erreur: ${errorMessage}`, 20, 70);
  pdf.text('Le fichier n\'a pas pu être converti correctement.', 20, 90);
  
  const pdfArrayBuffer = pdf.output('arraybuffer');
  return Buffer.from(pdfArrayBuffer);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }

    // Vérifier le type de fichier
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
      'application/vnd.openxmlformats-officedocument.presentationml.presentation', // .pptx
      'application/msword', // .doc
      'application/vnd.ms-powerpoint', // .ppt
    ];

    if (!validTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Type de fichier non supporté. Utilisez .docx, .pptx, .doc ou .ppt' 
      }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    
    try {
      let pdfBuffer: Buffer;

      // Conversion selon le type de fichier
      if (file.type.includes('wordprocessingml') || file.type === 'application/msword') {
        // Conversion Word vers PDF avec formatting amélioré
        console.log('Conversion Word vers PDF...');
        
        try {
          // Vérifier si c'est un ancien format .doc
          if (file.type === 'application/msword' || file.name.endsWith('.doc')) {
            // Pour les anciens fichiers .doc, créer un PDF informatif
            const pdf = new jsPDF();
            pdf.setFontSize(16);
            pdf.setFont("helvetica", "bold");
            pdf.text('Fichier Word (.doc) détecté', 20, 30);
            
            pdf.setFontSize(12);
            pdf.setFont("helvetica", "normal");
            pdf.text('Nom du fichier: ' + file.name, 20, 50);
            pdf.text('Taille: ' + (file.size / 1024 / 1024).toFixed(2) + ' MB', 20, 70);
            
            pdf.setFontSize(10);
            pdf.text('Note: Les fichiers .doc (ancien format Word) nécessitent', 20, 100);
            pdf.text('une conversion spéciale. Seuls les fichiers .docx', 20, 110);
            pdf.text('(nouveau format) peuvent être entièrement convertis.', 20, 120);
            pdf.text('', 20, 130);
            pdf.text('Recommandation: Ouvrez le fichier dans Word et', 20, 140);
            pdf.text('sauvegardez-le au format .docx pour une conversion complète.', 20, 150);
            
            const pdfArrayBuffer = pdf.output('arraybuffer');
            pdfBuffer = Buffer.from(pdfArrayBuffer);
          } else {
            // Pour les fichiers .docx (format moderne) - Conversion avec formatage préservé
            console.log('Conversion Word .docx vers PDF avec formatage...');
            
            try {
              // Utiliser mammoth en mode HTML pour préserver le formatage
              const result = await mammoth.convertToHtml({ buffer });
              const html = result.value;
              
              if (!html || html.trim().length === 0) {
                throw new Error('Aucun contenu HTML extractible trouvé');
              }

              // CSS pour améliorer le rendu
              const styledHtml = `
                <!DOCTYPE html>
                <html>
                <head>
                  <meta charset="utf-8">
                  <style>
                    body { 
                      font-family: 'Times New Roman', serif; 
                      font-size: 12pt; 
                      line-height: 1.5; 
                      margin: 40px; 
                      color: #000;
                    }
                    h1 { 
                      font-size: 18pt; 
                      font-weight: bold; 
                      margin-top: 20px; 
                      margin-bottom: 15px;
                      color: #000;
                    }
                    h2 { 
                      font-size: 16pt; 
                      font-weight: bold; 
                      margin-top: 18px; 
                      margin-bottom: 12px;
                      color: #000;
                    }
                    h3 { 
                      font-size: 14pt; 
                      font-weight: bold; 
                      margin-top: 16px; 
                      margin-bottom: 10px;
                      color: #000;
                    }
                    p { 
                      margin-bottom: 12px; 
                      text-align: justify;
                    }
                    strong { 
                      font-weight: bold; 
                    }
                    em { 
                      font-style: italic; 
                    }
                    ul, ol { 
                      margin-bottom: 12px; 
                      padding-left: 25px;
                    }
                    li { 
                      margin-bottom: 5px; 
                    }
                    .document-header {
                      border-bottom: 2px solid #ccc;
                      padding-bottom: 10px;
                      margin-bottom: 20px;
                    }
                    .document-title {
                      font-size: 16pt;
                      font-weight: bold;
                      color: #333;
                    }
                    .document-info {
                      font-size: 10pt;
                      color: #666;
                      margin-top: 5px;
                    }
                  </style>
                </head>
                <body>
                  <div class="document-header">
                    <div class="document-title">Document Word converti</div>
                    <div class="document-info">Fichier original: ${file.name}</div>
                    <div class="document-info">Converti le: ${new Date().toLocaleDateString('fr-FR')}</div>
                  </div>
                  ${html}
                </body>
                </html>
              `;

              // Utiliser Puppeteer pour convertir HTML en PDF avec un bon rendu
              const browser = await puppeteer.launch({
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
              });
              
              const page = await browser.newPage();
              await page.setContent(styledHtml, { waitUntil: 'networkidle0' });
              
              const pdfBufferData = await page.pdf({
                format: 'A4',
                margin: {
                  top: '1cm',
                  right: '1cm',
                  bottom: '1cm',
                  left: '1cm'
                },
                printBackground: true
              });
              
              await browser.close();
              
              pdfBuffer = Buffer.from(pdfBufferData);
              
            } catch (puppeteerError) {
              console.warn('Erreur Puppeteer, utilisation de jsPDF en fallback:', puppeteerError);
              
              // Fallback vers jsPDF si Puppeteer échoue
              const result = await mammoth.extractRawText({ buffer });
              const text = result.value;

              const pdf = new jsPDF();
              pdf.setFont("helvetica", "normal");
              pdf.setFontSize(11);
              
              const pageWidth = pdf.internal.pageSize.getWidth();
              const pageHeight = pdf.internal.pageSize.getHeight();
              const margin = 20;
              const maxWidth = pageWidth - (margin * 2);
              const lineHeight = 6;
              let yPosition = margin;

              // En-tête
              pdf.setFontSize(16);
              pdf.setFont("helvetica", "bold");
              pdf.text('Document Word converti (mode fallback)', margin, yPosition);
              yPosition += 20;
              
              pdf.setFontSize(12);
              pdf.setFont("helvetica", "normal");
              
              const paragraphs = text.split('\n').filter(p => p.trim().length > 0);
              
              for (const paragraph of paragraphs) {
                const lines = pdf.splitTextToSize(paragraph.trim(), maxWidth);
                
                for (const line of lines) {
                  if (yPosition + lineHeight > pageHeight - margin) {
                    pdf.addPage();
                    yPosition = margin;
                  }
                  
                  pdf.text(line, margin, yPosition);
                  yPosition += lineHeight;
                }
                
                yPosition += 4; // Espacement entre paragraphes
              }

              const pdfArrayBuffer = pdf.output('arraybuffer');
              pdfBuffer = Buffer.from(pdfArrayBuffer);
            }
          }

        } catch (wordError) {
          console.error('Erreur lors de la conversion Word:', wordError);
          pdfBuffer = createErrorPDF(file.name, (wordError as Error).message);
        }

      } else if (file.type.includes('presentationml') || file.type === 'application/vnd.ms-powerpoint') {
        // Pour PowerPoint, on créé un PDF simple avec un message
        console.log('Conversion PowerPoint vers PDF...');
        const pdf = new jsPDF();
        pdf.setFontSize(16);
        pdf.setFont("helvetica", "bold");
        pdf.text('Présentation PowerPoint convertie', 20, 30);
        
        pdf.setFontSize(12);
        pdf.setFont("helvetica", "normal");
        pdf.text('Nom du fichier original: ' + file.name, 20, 50);
        pdf.text('Taille du fichier: ' + (file.size / 1024 / 1024).toFixed(2) + ' MB', 20, 70);
        
        pdf.setFontSize(10);
        pdf.text('Note: Les présentations PowerPoint nécessitent une conversion', 20, 100);
        pdf.text('plus avancée pour préserver complètement la mise en forme,', 20, 110);
        pdf.text('les images et les animations. Cette version convertit', 20, 120);
        pdf.text('uniquement les informations de base du fichier.', 20, 130);
        
        // Ajouter la date de conversion
        const now = new Date();
        pdf.text('Converti le: ' + now.toLocaleDateString('fr-FR'), 20, 160);
        
        const pdfArrayBuffer = pdf.output('arraybuffer');
        pdfBuffer = Buffer.from(pdfArrayBuffer);
      } else {
        throw new Error('Type de fichier non supporté pour la conversion');
      }

      // Retourner le PDF
      const response = new NextResponse(new Uint8Array(pdfBuffer));
      response.headers.set('Content-Type', 'application/pdf');
      response.headers.set('Content-Disposition', `attachment; filename="${file.name.replace(/\.[^/.]+$/, '.pdf')}"`);
      
      return response;

    } catch (conversionError) {
      console.error('Erreur de conversion:', conversionError);
      return NextResponse.json({ 
        error: 'Erreur lors de la conversion du fichier: ' + (conversionError as Error).message 
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Erreur lors du traitement du fichier:', error);
    return NextResponse.json({ 
      error: 'Erreur interne du serveur' 
    }, { status: 500 });
  }
}