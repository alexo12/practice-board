import express, { Request, Response } from 'express';
import { mondayCodeSessionAuth } from '@middlewares/auth.middleware';
import { FragranceService } from '@services/fragrance.service';
import bodyParser from 'body-parser';

const fragranceRouter = express.Router();

fragranceRouter.use(bodyParser.json());
fragranceRouter.use(mondayCodeSessionAuth);

// GET all fragrances for a board
fragranceRouter.get('/:boardId', async (req: Request, res: Response) => {
  const userId = req.session?.userId;
  const { boardId } = req.params;

  const service = await FragranceService.create(userId, boardId);
  const fragrances = await service.list();

  res.status(200).json(fragrances);
});

// ADD a fragrance
fragranceRouter.post('/', async (req: Request, res: Response) => {
  const userId = req.session?.userId;
  const { boardId, name } = req.body;

  try {
    const service = await FragranceService.create(userId, boardId);
    const fragrance = await service.add(name);
    res.status(201).json(fragrance);
  } catch (err) {
    res.status(400).json({ message: (err as Error).message });
  }
});

// BULK add fragrances
fragranceRouter.post('/bulk', async (req: Request, res: Response) => {
  const userId = req.session?.userId;
  const { boardId, names } = req.body;

  if (!Array.isArray(names) || names.length === 0) {
    res.status(400).json({ message: 'names must be a non-empty array' });
    return;
  }

  const service = await FragranceService.create(userId, boardId);
  const fragrances = await service.addBulk(names);

  res.status(201).json(fragrances);
});

// UPDATE a fragrance
fragranceRouter.put('/:fragranceId', async (req: Request, res: Response) => {
  const userId = req.session?.userId;
  const { fragranceId } = req.params;
  const { boardId, name } = req.body;

  try {
    const service = await FragranceService.create(userId, boardId);
    const fragrance = await service.update(fragranceId, name);
    res.status(200).json(fragrance);
  } catch (err) {
    res.status(404).json({ message: (err as Error).message });
  }
});

// DELETE a fragrance
fragranceRouter.delete('/:fragranceId', async (req: Request, res: Response) => {
  const userId = req.session?.userId;
  const { fragranceId } = req.params;
  const { boardId } = req.query;

  try {
    const service = await FragranceService.create(userId, boardId as string);
    await service.delete(fragranceId);
    res.status(204).send();
  } catch (err) {
    res.status(404).json({ message: (err as Error).message });
  }
});

export default fragranceRouter;
