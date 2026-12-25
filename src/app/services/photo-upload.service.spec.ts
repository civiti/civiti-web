import { TestBed } from '@angular/core/testing';
import { PhotoUploadService } from './photo-upload.service';

interface WorkerRequest {
  imageCompressionLibUrl: string;
}

interface WorkerReply {
  progress?: number;
  file?: File;
  error?: string;
}

/** "Exif", then a minimal TIFF block holding one tag: orientation 1. */
const EXIF = [
  0x45, 0x78, 0x69, 0x66, 0, 0,
  0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8,
  0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, 1, 0, 0,
  0, 0, 0, 0,
];

/** A noisy JPEG (noise barely compresses) with an EXIF segment, like a phone photo. */
async function jpegWithExif(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 900;
  const context = canvas.getContext('2d')!;
  const pixels = context.createImageData(canvas.width, canvas.height);
  for (let i = 0; i < pixels.data.length; i++) {
    pixels.data[i] = i % 4 === 3 ? 255 : Math.random() * 256;
  }
  context.putImageData(pixels, 0, 0);
  const blob = await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), 'image/jpeg', 0.95));

  // APP1 goes right after the two-byte start-of-image marker.
  const app1 = new Uint8Array([0xff, 0xe1, 0, EXIF.length + 2, ...EXIF]);
  return new File([blob.slice(0, 2), app1, blob.slice(2)], 'groapa.jpg', { type: 'image/jpeg' });
}

/** Looks at the header only: "Exif" can turn up by chance in the noise that follows. */
async function hasExif(file: File): Promise<boolean> {
  return new TextDecoder('latin1').decode(await file.slice(0, 1024).arrayBuffer()).includes('Exif');
}

describe('PhotoUploadService.compress', () => {
  const RealWorker = window.Worker;
  let requests: WorkerRequest[];
  let replies: WorkerReply[];
  /** Set to send the worker to another copy of the library than the service asked for. */
  let libUrlOverride: string | null;

  beforeEach(() => {
    requests = [];
    replies = [];
    libUrlOverride = null;

    // The library falls back to the main thread without a word when its worker fails, so a
    // compressed file alone does not prove that the worker ran: listen to the worker itself.
    window.Worker = class extends RealWorker {
      constructor(url: string | URL) {
        super(url);
        this.addEventListener('message', ({ data }: MessageEvent<WorkerReply>) => {
          if (data.progress === undefined) replies.push(data);
        });
      }

      override postMessage(message: WorkerRequest): void {
        requests.push(message);
        super.postMessage(libUrlOverride ? { ...message, imageCompressionLibUrl: libUrlOverride } : message);
      }
    };
  });

  afterEach(() => {
    window.Worker = RealWorker;
  });

  it('compresses in the worker, with the library served from our own site', async () => {
    const original = await jpegWithExif();
    expect(await hasExif(original)).toBeTrue();

    const result = await TestBed.inject(PhotoUploadService).compress(original);

    expect(requests.map((r) => r.imageCompressionLibUrl)).toEqual([
      `${location.origin}/assets/browser-image-compression.js`,
    ]);
    expect(replies.length).toBe(1);
    expect(replies[0].error).toBeUndefined();
    expect(replies[0].file).toBe(result);

    expect(result.type).toBe('image/jpeg');
    expect(result.size).toBeLessThan(original.size);
    expect(await hasExif(result)).toBeFalse();
  });

  it('still strips EXIF when the worker cannot load the library', async () => {
    const original = await jpegWithExif();
    libUrlOverride = `${location.origin}/assets/missing.js`;

    const result = await TestBed.inject(PhotoUploadService).compress(original);

    expect(replies.length).toBe(1);
    expect(replies[0].error).toContain('missing.js');
    expect(result.type).toBe('image/jpeg');
    expect(result.size).toBeLessThan(original.size);
    expect(await hasExif(result)).toBeFalse();
  });
});
