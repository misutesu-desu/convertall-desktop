import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import mammoth from 'mammoth';
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

export async function convertDocument(
  inputPath: string,
  targetFormat: string,
  outputDir: string,
  onProgress: (progress: number) => void
): Promise<string> {
  const filename = path.basename(inputPath, path.extname(inputPath));
  const normalizedFormat = targetFormat.toLowerCase();
  const outputExt = `.${normalizedFormat}`;
  const outputPath = path.join(outputDir, `${filename}${outputExt}`);
  const inputExt = path.extname(inputPath).toLowerCase();

  // Ensure output directory exists
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  onProgress(10);

  if (normalizedFormat === 'pdf') {
    if (['.png', '.jpg', '.jpeg', '.webp', '.tiff', '.bmp', '.gif'].includes(inputExt)) {
      // Image to PDF
      onProgress(30);
      const pdfDoc = await PDFDocument.create();

      // Convert image to PNG/JPEG bytes using sharp to ensure compatibility with pdf-lib
      const imageBuffer = await sharp(inputPath).png().toBuffer();
      onProgress(60);

      const pngImage = await pdfDoc.embedPng(imageBuffer);
      const { width, height } = pngImage.scale(1.0);

      // Add a page matching the image size
      const page = pdfDoc.addPage([width, height]);
      page.drawImage(pngImage, {
        x: 0,
        y: 0,
        width,
        height,
      });

      const pdfBytes = await pdfDoc.save();
      fs.writeFileSync(outputPath, pdfBytes);
      onProgress(100);
      return outputPath;
    } else if (inputExt === '.txt') {
      // TXT to PDF
      onProgress(30);
      const text = fs.readFileSync(inputPath, 'utf8');
      await createPdfFromText(text, outputPath, onProgress);
      return outputPath;
    } else if (inputExt === '.docx') {
      // DOCX to PDF
      onProgress(30);
      const result = await mammoth.extractRawText({ path: inputPath });
      const text = result.value;
      onProgress(60);
      await createPdfFromText(text, outputPath, onProgress);
      return outputPath;
    } else {
      throw new Error(`Unsupported conversion: Cannot convert ${inputExt} to PDF`);
    }
  } else if (normalizedFormat === 'txt') {
    if (inputExt === '.docx') {
      // DOCX to TXT
      onProgress(40);
      const result = await mammoth.extractRawText({ path: inputPath });
      fs.writeFileSync(outputPath, result.value, 'utf8');
      onProgress(100);
      return outputPath;
    } else {
      throw new Error(`Unsupported conversion: Cannot convert ${inputExt} to TXT`);
    }
  } else {
    throw new Error(`Unsupported target document format: ${targetFormat}`);
  }
}

async function createPdfFromText(text: string, outputPath: string, onProgress: (progress: number) => void): Promise<void> {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSize = 11;
  const leading = 14;
  const margin = 50;

  // Simple page layout parameters
  const pageHeight = 792; // Letter size height
  const pageWidth = 612;  // Letter size width
  const contentWidth = pageWidth - (margin * 2);

  // Helper to split text into lines that fit the page width
  const lines: string[] = [];
  const rawParagraphs = text.split('\n');

  for (const para of rawParagraphs) {
    if (para.trim() === '') {
      lines.push('');
      continue;
    }

    const words = para.split(/\s+/);
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine === '' ? word : `${currentLine} ${word}`;
      const width = font.widthOfTextAtSize(testLine, fontSize);
      if (width < contentWidth) {
        currentLine = testLine;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine !== '') {
      lines.push(currentLine);
    }
  }

  onProgress(70);

  // Add pages and draw lines
  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // If y exceeds page bounds, create a new page
    if (y < margin) {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }

    if (line !== '') {
      currentPage.drawText(line, {
        x: margin,
        y: y,
        size: fontSize,
        font: font,
        color: rgb(0.1, 0.1, 0.1),
      });
    }

    y -= leading;
  }

  onProgress(90);
  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(outputPath, pdfBytes);
  onProgress(100);
}
