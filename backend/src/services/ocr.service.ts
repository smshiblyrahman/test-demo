import Tesseract from 'tesseract.js';
import sharp from 'sharp';

export interface OCRResult {
  text: string;
  confidence: number;
}

export class TesseractOCRService {
  private worker: Tesseract.Worker | null = null;
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized && this.worker) {
      return;
    }

    this.worker = await Tesseract.createWorker('eng');
    this.initialized = true;
  }

  async extractText(imageBuffer: Buffer): Promise<OCRResult> {
    if (!this.worker) {
      await this.initialize();
    }

    if (!this.worker) {
      throw new Error('Failed to initialize Tesseract worker');
    }

    try {
      // Preprocess image: resize to max 1000px width, enhance contrast
      const processedImage = await sharp(imageBuffer)
        .resize({ width: 1000, withoutEnlargement: true })
        .normalize()
        .sharpen()
        .toBuffer();

      const { data } = await this.worker.recognize(processedImage);
      
      const text = data.text.trim();
      const confidence = data.confidence || 0;

      if (!text) {
        throw new Error('No text extracted from image');
      }

      return {
        text,
        confidence: Math.round(confidence * 100) / 100,
      };
    } catch (error) {
      throw new Error(`OCR extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async terminate(): Promise<void> {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.initialized = false;
    }
  }
}

export const ocrService = new TesseractOCRService();
