import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';

// Map to store running FFmpeg commands for cancellation
const activeCommands = new Map<string, ffmpeg.FfmpegCommand>();

export function cancelMediaConversion(taskId: string): boolean {
  const command = activeCommands.get(taskId);
  if (command) {
    command.kill('SIGKILL');
    activeCommands.delete(taskId);
    return true;
  }
  return false;
}

export function convertMedia(
  taskId: string,
  inputPath: string,
  targetFormat: string,
  outputDir: string,
  ffmpegPath: string,
  onProgress: (progress: number) => void
): Promise<string> {
  return new Promise((resolve, reject) => {
    // Tell fluent-ffmpeg where our static ffmpeg binary is located
    ffmpeg.setFfmpegPath(ffmpegPath);

    const filename = path.basename(inputPath, path.extname(inputPath));
    const normalizedFormat = targetFormat.toLowerCase();
    const outputPath = path.join(outputDir, `${filename}.${normalizedFormat}`);

    // If output directory doesn't exist, create it
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const command = ffmpeg(inputPath);
    activeCommands.set(taskId, command);

    // Apply basic video/audio conversion options based on target format
    command.toFormat(normalizedFormat);

    // Audio-specific optimizations for standard formats
    if (['mp3', 'wav', 'ogg', 'aac'].includes(normalizedFormat)) {
      if (normalizedFormat === 'mp3') {
        command.audioCodec('libmp3lame').audioBitrate(192);
      } else if (normalizedFormat === 'wav') {
        command.audioCodec('pcm_s16le');
      } else if (normalizedFormat === 'aac') {
        command.audioCodec('aac');
      } else if (normalizedFormat === 'ogg') {
        command.audioCodec('libvorbis');
      }
    } else {
      // Video-specific settings (MP4, MKV, WEBM, MOV)
      if (normalizedFormat === 'mp4') {
        command.videoCodec('libx264').audioCodec('aac').outputOptions('-pix_fmt yuv420p');
      } else if (normalizedFormat === 'webm') {
        command.videoCodec('libvpx-vp9').audioCodec('libopus');
      } else if (normalizedFormat === 'mkv') {
        command.videoCodec('libx264').audioCodec('aac');
      } else if (normalizedFormat === 'mov') {
        command.videoCodec('libx264').audioCodec('aac');
      }
    }

    command
      .on('start', (commandLine) => {
        console.log(`Spawned FFmpeg with command: ${commandLine}`);
        onProgress(0);
      })
      .on('progress', (progress) => {
        if (progress.percent !== undefined) {
          // Normalize percentage (fluent-ffmpeg progress percent can be over 100 sometimes)
          const pct = Math.min(Math.max(Math.round(progress.percent), 0), 99);
          onProgress(pct);
        }
      })
      .on('end', () => {
        activeCommands.delete(taskId);
        onProgress(100);
        resolve(outputPath);
      })
      .on('error', (err) => {
        activeCommands.delete(taskId);
        if (err.message && err.message.includes('SIGKILL')) {
          reject(new Error('Conversion cancelled by user'));
        } else {
          reject(err);
        }
      });

    command.save(outputPath);
  });
}
