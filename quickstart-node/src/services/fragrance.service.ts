import { randomUUID } from 'crypto';
import { getStorageForUser } from '@utils/storage.utils';
import { Fragrance } from '@my-types/fragrance';

export class FragranceService {
  private storage: Awaited<ReturnType<typeof getStorageForUser>>;
  private boardId: string;

  private constructor(storage: Awaited<ReturnType<typeof getStorageForUser>>, boardId: string) {
    this.storage = storage;
    this.boardId = boardId;
  }

  static async create(userId: string, boardId: string): Promise<FragranceService> {
    const storage = await getStorageForUser(userId);
    return new FragranceService(storage, boardId);
  }

  private get key(): string {
    return `fragrances:${this.boardId}`;
  }

  private async getAll(): Promise<Fragrance[]> {
    const result = await this.storage.get<Fragrance[]>(this.key);

    if (Array.isArray(result?.value)) {
      return result.value;
    }

    // Corrupted data - clear it
    if (result?.value !== undefined) {
      console.log('[FragranceService] Corrupted data, clearing');
      await this.storage.delete(this.key);
    }

    return [];
  }

  private async saveAll(fragrances: Fragrance[]): Promise<void> {
    await this.storage.set(this.key, fragrances);
  }

  // ─── Public Methods ───

  async list(): Promise<Fragrance[]> {
    return this.getAll();
  }

  async add(name: string): Promise<Fragrance> {
    const fragrances = await this.getAll();

    // Check for duplicate
    if (fragrances.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('Fragrance already exists');
    }

    const newFragrance: Fragrance = {
      id: randomUUID(),
      name,
    };

    fragrances.push(newFragrance);
    await this.saveAll(fragrances);

    return newFragrance;
  }

  async addBulk(names: string[]): Promise<Fragrance[]> {
    // Clear existing and start fresh
    await this.storage.delete(this.key);

    const newFragrances: Fragrance[] = names.map((name) => ({
      id: randomUUID(),
      name,
    }));

    await this.saveAll(newFragrances);
    return newFragrances;
  }

  async update(fragranceId: string, name: string): Promise<Fragrance> {
    const fragrances = await this.getAll();
    const index = fragrances.findIndex((f) => f.id === fragranceId);

    if (index === -1) {
      throw new Error('Fragrance not found');
    }

    fragrances[index].name = name;
    await this.saveAll(fragrances);

    return fragrances[index];
  }

  async delete(fragranceId: string): Promise<void> {
    const fragrances = await this.getAll();
    const index = fragrances.findIndex((f) => f.id === fragranceId);

    if (index === -1) {
      throw new Error('Fragrance not found');
    }

    fragrances.splice(index, 1);
    await this.saveAll(fragrances);
  }
}
