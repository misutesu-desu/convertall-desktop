import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import { execFile } from 'child_process';

// Fallback to ffmpeg for formats sharp doesn't write, like BMP
function convertWithFFmpeg(inputPath: string, outputPath: string, ffmpegPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    execFile(ffmpegPath, ['-y', '-i', inputPath, outputPath], (error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

export async function convertImage(
  inputPath: string,
  targetFormat: string,
  outputDir: string,
  ffmpegPath: string,
  onProgress: (progress: number) => void
): Promise<string> {
  const filename = path.basename(inputPath, path.extname(inputPath));
  const normalizedFormat = targetFormat.toLowerCase();
  const outputExt = normalizedFormat === 'jpeg' || normalizedFormat === 'jpg' ? '.jpg' : `.${normalizedFormat}`;
  const outputPath = path.join(outputDir, `${filename}${outputExt}`);

  onProgress(10);

  // If output directory doesn't exist, create it
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Handle format conversion
  if (normalizedFormat === 'bmp') {
    onProgress(30);
    await convertWithFFmpeg(inputPath, outputPath, ffmpegPath);
    onProgress(100);
  } else {
    // Standard sharp conversion
    let pipeline = sharp(inputPath);
    onProgress(40);

    switch (normalizedFormat) {
      case 'png':
        pipeline = pipeline.png();
        break;
      case 'jpg':
      case 'jpeg':
        pipeline = pipeline.jpeg({ quality: 90 });
        break;
      case 'webp':
        pipeline = pipeline.webp({ quality: 80 });
        break;
      case 'gif':
        pipeline = pipeline.gif();
        break;
      case 'tiff':
        pipeline = pipeline.tiff();
        break;
      default:
        throw new Error(`Unsupported image format: ${targetFormat}`);
    }

    await pipeline.toFile(outputPath);
    onProgress(100);
  }

  return outputPath;
}
