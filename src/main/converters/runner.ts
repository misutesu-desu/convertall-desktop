import path from 'path';
import { convertImage } from './image';
import { convertMedia, cancelMediaConversion } from './media';
import { convertDocument } from './document';

export interface Task {
  id: string;
  inputPath: string;
  targetFormat: string;
  outputDir: string;
  status: 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  error?: string;
  outputPath?: string;
}

export class TaskRunner {
  private queue: Task[] = [];
  private activeTasks = new Set<string>();
  private maxConcurrency = 2;
  private ffmpegPath: string;

  constructor(ffmpegPath: string, maxConcurrency = 2) {
    this.ffmpegPath = ffmpegPath;
    this.maxConcurrency = maxConcurrency;
  }

  public setMaxConcurrency(limit: number) {
    this.maxConcurrency = limit;
    this.processQueue();
  }

  // Callback hooks set by the main process
  public onProgressCallback?: (taskId: string, progress: number) => void;
  public onStatusCallback?: (
    taskId: string,
    status: 'completed' | 'failed',
    outputPath?: string,
    error?: string
  ) => void;

  public addTask(id: string, inputPath: string, targetFormat: string, outputDir: string) {
    const task: Task = {
      id,
      inputPath,
      targetFormat,
      outputDir,
      status: 'queued',
      progress: 0,
    };
    this.queue.push(task);
    this.processQueue();
  }

  public cancelTask(id: string) {
    const taskIndex = this.queue.findIndex((t) => t.id === id);
    if (taskIndex === -1) return;

    const task = this.queue[taskIndex];

    if (task.status === 'running') {
      task.status = 'cancelled';
      this.activeTasks.delete(id);

      // Attempt to cancel ffmpeg if running
      const ext = path.extname(task.inputPath).toLowerCase();
      if (this.isMediaExtension(ext)) {
        cancelMediaConversion(id);
      }
    } else if (task.status === 'queued') {
      task.status = 'cancelled';
    }

    // Remove from queue
    this.queue.splice(taskIndex, 1);
    this.processQueue();
  }

  private isImageExtension(ext: string): boolean {
    return ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.tiff', '.bmp'].includes(ext);
  }

  private isMediaExtension(ext: string): boolean {
    return ['.mp4', '.mp3', '.wav', '.mkv', '.mov', '.webm', '.ogg', '.aac'].includes(ext);
  }

  private isDocumentExtension(ext: string): boolean {
    return ['.pdf', '.txt', '.docx'].includes(ext);
  }

  private processQueue() {
    if (this.activeTasks.size >= this.maxConcurrency) return;

    const nextTask = this.queue.find((t) => t.status === 'queued');
    if (!nextTask) return;

    nextTask.status = 'running';
    this.activeTasks.add(nextTask.id);

    // Start conversion asynchronously
    this.runTask(nextTask).catch((err) => {
      console.error(`Task ${nextTask.id} failed:`, err);
    });

    // Run again in case concurrency limit has not been reached
    this.processQueue();
  }

  private async runTask(task: Task) {
    const ext = path.extname(task.inputPath).toLowerCase();
    let outputPath = '';

    try {
      if (this.isImageExtension(ext)) {
        outputPath = await convertImage(
          task.inputPath,
          task.targetFormat,
          task.outputDir,
          this.ffmpegPath,
          (progress) => this.handleProgress(task.id, progress)
        );
      } else if (this.isMediaExtension(ext)) {
        outputPath = await convertMedia(
          task.id,
          task.inputPath,
          task.targetFormat,
          task.outputDir,
          this.ffmpegPath,
          (progress) => this.handleProgress(task.id, progress)
        );
      } else if (this.isDocumentExtension(ext)) {
        outputPath = await convertDocument(
          task.inputPath,
          task.targetFormat,
          task.outputDir,
          (progress) => this.handleProgress(task.id, progress)
        );
      } else {
        throw new Error(`Unsupported file extension: ${ext}`);
      }

      // If task was cancelled during execution, don't trigger completion
      if (task.status === 'cancelled' || !this.activeTasks.has(task.id)) {
        return;
      }

      task.status = 'completed';
      task.progress = 100;
      task.outputPath = outputPath;
      this.activeTasks.delete(task.id);

      if (this.onStatusCallback) {
        this.onStatusCallback(task.id, 'completed', outputPath);
      }
    } catch (err: any) {
      if (task.status === 'cancelled' || !this.activeTasks.has(task.id)) {
        return;
      }

      task.status = 'failed';
      task.error = err.message || 'Unknown error occurred';
      this.activeTasks.delete(task.id);

      if (this.onStatusCallback) {
        this.onStatusCallback(task.id, 'failed', undefined, task.error);
      }
    } finally {
      this.processQueue();
    }
  }

  private handleProgress(taskId: string, progress: number) {
    // Keep internal task progress updated
    const task = this.queue.find((t) => t.id === taskId);
    if (task && task.status === 'running') {
      task.progress = progress;
      if (this.onProgressCallback) {
        this.onProgressCallback(taskId, progress);
      }
    }
  }
}
