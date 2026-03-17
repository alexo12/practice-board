import express, { Request, Response } from 'express';
import { mondayCodeSessionAuth } from '@middlewares/auth.middleware';
import { StorageService, SecureStorageService } from '@services/monday-code';
import { FragranceService } from '@services/fragrance.service';
import { Fragrance } from '@my-types/fragrance';
import bodyParser from 'body-parser';
import { Unauthorized } from 'http-errors';
import { randomUUID } from 'crypto';
import { getStorageForUser } from '@utils/storage.utils';

const fragranceRouter = express.Router();

fragranceRouter.use(bodyParser.json());
fragranceRouter.use(mondayCodeSessionAuth);

// Test endpoint to verify storage works
fragranceRouter.get('/test/storage', async (req: Request, res: Response) => {
  const userId = req.session?.userId;
  const storage = await getStorageForUser(userId);

  const testKey = `test:${Date.now()}`;
  const testData = [{ id: '123', name: 'Test' }];

  console.log('[TEST] Writing to key:', testKey);
  const writeResult = await storage.set(testKey, testData);
  console.log('[TEST] Write result:', JSON.stringify(writeResult));

  const readResult = await storage.get<Fragrance[]>(testKey);
  console.log('[TEST] Read result:', JSON.stringify(readResult));

  // Cleanup
  await storage.delete(testKey);

  const valueArray = readResult?.value;
  res.json({
    writeResult,
    readResult,
    testPassed: Array.isArray(valueArray) && valueArray[0]?.id === '123',
  });
});

fragranceRouter.get('/:boardId', async (req: Request, res: Response) => {
  // Get monday token securely
  const userId = req.session?.userId;
  const boardId = req.params.boardId;

  const storage = await getStorageForUser(userId);

  const result = await storage.get<Fragrance[]>(`fragrances:${boardId}`);
  console.log('[fragranceRouter] GET result:', JSON.stringify(result));

  // Handle different possible response structures from Monday SDK
  const storedFragrances = result?.value ?? result ?? [];
  console.log('[fragranceRouter] storedFragrances:', JSON.stringify(storedFragrances));

  // Ensure we return an array - if corrupted, delete and return empty
  if (!Array.isArray(storedFragrances)) {
    console.log('[fragranceRouter] Corrupted data detected, clearing storage');
    await storage.delete(`fragrances:${boardId}`);
    res.status(200).json([]);
    return;
  }

  res.status(200).json(storedFragrances);
});

fragranceRouter.post('/', async (req: Request, res: Response) => {
  const { boardId, name } = req.body;
  const userId = req.session?.userId;

  const storage = await getStorageForUser(userId);

  const newFragrance: Fragrance = {
    id: randomUUID(),
    name,
  };

  // ADD a fragrance to a specific board
  const result = await storage.get<Fragrance[]>(`fragrances:${boardId}`);
  console.log('[fragranceRouter] POST - existing data:', JSON.stringify(result));

  // Handle corrupted data - delete it first, then use empty array
  let existingFragrances: Fragrance[] = [];
  if (Array.isArray(result?.value)) {
    existingFragrances = result.value;
  } else if (result?.value !== undefined) {
    // Corrupted data exists - delete it first
    console.log('[fragranceRouter] POST - corrupted data, deleting first');
    await storage.delete(`fragrances:${boardId}`);
  }
  existingFragrances.push(newFragrance);

  console.log('[fragranceRouter] POST - about to store:', JSON.stringify(existingFragrances));
  const setResult = await storage.set(`fragrances:${boardId}`, existingFragrances);
  console.log('[fragranceRouter] POST - set result:', JSON.stringify(setResult));

  // Verify the write
  const verification = await storage.get<Fragrance[]>(`fragrances:${boardId}`);
  console.log('[fragranceRouter] POST - verification read:', JSON.stringify(verification));
  res.status(201).json(newFragrance);
});

// Bulk add fragrances (for seeding)
fragranceRouter.post('/bulk', async (req: Request, res: Response) => {
  const { boardId, names } = req.body;
  const userId = req.session?.userId;

  if (!Array.isArray(names) || names.length === 0) {
    res.status(400).json({ message: 'names must be a non-empty array' });
    return;
  }

  const storage = await getStorageForUser(userId);

  // Clear any corrupted data first
  await storage.delete(`fragrances:${boardId}`);

  // Create all fragrances at once
  const newFragrances: Fragrance[] = names.map((name: string) => ({
    id: randomUUID(),
    name,
  }));

  console.log('[fragranceRouter] BULK - storing:', JSON.stringify(newFragrances));
  const setResult = await storage.set(`fragrances:${boardId}`, newFragrances);
  console.log('[fragranceRouter] BULK - set result:', JSON.stringify(setResult));

  res.status(201).json(newFragrances);
});

fragranceRouter.put('/:fragranceId', async (req: Request, res: Response) => {
  const { boardId, name } = req.body;
  const userId = req.session?.userId;
  const fragranceId = req.params.fragranceId;

  const storage = await getStorageForUser(userId);

  const result = await storage.get<Fragrance[]>(`fragrances:${boardId}`);
  const existingFragrances = Array.isArray(result?.value) ? result.value : [];
  const fragranceIndex = existingFragrances.findIndex((f) => f.id === fragranceId);

  if (fragranceIndex === -1) {
    res.status(404).json({ message: 'Fragrance not found' });
    return;
  }

  existingFragrances[fragranceIndex].name = name;
  await storage.set(`fragrances:${boardId}`, existingFragrances);

  res.status(200).json(existingFragrances[fragranceIndex]);
});

fragranceRouter.delete('/:fragranceId', async (req: Request, res: Response) => {
  const { boardId } = req.query;
  const fragranceId = req.params.fragranceId;
  const userId = req.session?.userId;

  const storage = await getStorageForUser(userId);

  const result = await storage.get<Fragrance[]>(`fragrances:${boardId}`);
  console.log('[fragranceRouter] DELETE - storage result:', JSON.stringify(result));

  const existingFragrances = Array.isArray(result?.value) ? result.value : [];
  console.log(
    '[fragranceRouter] DELETE - looking for:',
    fragranceId,
    'in',
    existingFragrances.map((f) => f.id),
  );

  const fragranceIndex = existingFragrances.findIndex((f) => f.id === fragranceId);

  if (fragranceIndex === -1) {
    res.status(404).json({ message: 'Fragrance not found' });
    return;
  }

  existingFragrances.splice(fragranceIndex, 1);
  await storage.set(`fragrances:${boardId}`, existingFragrances);

  res.status(204).send();
});

export default fragranceRouter;
