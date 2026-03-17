import express, { Request, Response } from 'express';
import { mondayCodeSessionAuth } from '@middlewares/auth.middleware';
import { FragranceService } from '@services/fragrance.service';
import bodyParser from 'body-parser';

const fragranceRouter = express.Router();

fragranceRouter.use(bodyParser.json());
fragranceRouter.use(mondayCodeSessionAuth);

fragranceRouter.get('/:boardId', async (req: Request, res: Response) => {
  const fragrances = await FragranceService.getAll(req.params.boardId);
  res.status(200).json(fragrances);
});

fragranceRouter.post('/', async (req: Request, res: Response) => {
  const { boardId, name } = req.body;
  const fragrance = await FragranceService.create(boardId, name);
  res.status(201).json(fragrance);
});

fragranceRouter.put('/:fragranceId', async (req: Request, res: Response) => {
  const { boardId, name } = req.body;
  const fragrance = await FragranceService.update(boardId, req.params.fragranceId, name);
  res.status(200).json(fragrance);
});

fragranceRouter.delete('/:fragranceId', async (req: Request, res: Response) => {
  await FragranceService.remove(req.body.boardId, req.params.fragranceId);
  res.status(204).send();
});

export default fragranceRouter;
