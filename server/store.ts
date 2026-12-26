import fs from 'fs';
import path from 'path';
import type { MuseumDatabase } from './types.ts';
import { createInitialDatabase } from './data/seed.ts';

export class MuseumStore {
  private data: MuseumDatabase;
  private filePath: string | null;

  constructor(options?: { filePath?: string | null; initialData?: MuseumDatabase }) {
    const defaultPath = process.env.VERCEL
      ? path.join('/tmp', 'museum-store.json')
      : path.resolve(process.cwd(), '.data', 'museum-store.json');

    this.filePath = options?.filePath === undefined ? defaultPath : options.filePath;

    if (options?.initialData) {
      this.data = options.initialData;
      return;
    }

    if (this.filePath && fs.existsSync(this.filePath)) {
      try {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw) as MuseumDatabase;
        if (parsed && Array.isArray(parsed.artists) && Array.isArray(parsed.artworks)) {
          this.data = parsed;
          return;
        }
      } catch {
        // Fallback to clean seed if file is corrupt
      }
    }

    this.data = createInitialDatabase();
    this.persist();
  }

  get db(): MuseumDatabase {
    return this.data;
  }

  persist(): void {
    if (!this.filePath) return;
    try {
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const tmp = `${this.filePath}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), 'utf-8');
      fs.renameSync(tmp, this.filePath);
    } catch {
      // Keep running in-memory if filesystem is read-only
    }
  }
}

export function createInMemoryStore(): MuseumStore {
  return new MuseumStore({ filePath: null, initialData: createInitialDatabase() });
}
