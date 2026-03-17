import { NotFound, BadRequest } from 'http-errors';
import { randomUUID } from 'crypto';

type Fragrance = {
  id: string;
  name: string;
  createdAt: string;
};

const fragranceStore: Record<string, Fragrance[]> = {};

const getOrCreateBoard = (boardId: string): Fragrance[] => {
  return (fragranceStore[boardId] ??= []);
};

const getAll = async (boardId: string): Promise<Fragrance[]> => {
  return getOrCreateBoard(boardId);
};

const create = async (boardId: string, name: string): Promise<Fragrance> => {
  const fragrances = getOrCreateBoard(boardId);

  // Capitalize first letter
  const formatted = name.charAt(0).toUpperCase() + name.slice(1);

  if (fragrances.some((f) => f.name.toLowerCase() === formatted.toLowerCase())) {
    throw new BadRequest(`Fragrance "${formatted}" already exists`);
  }

  const newFragrance: Fragrance = {
    id: randomUUID(),
    name: formatted,
    createdAt: new Date().toISOString(),
  };

  fragrances.push(newFragrance);
  return newFragrance;
};

const update = async (
  boardId: string,
  fragranceId: string,
  newName: string,
): Promise<Fragrance> => {
  const fragrances = getOrCreateBoard(boardId);
  const fragrance = fragrances.find((f) => f.id === fragranceId);

  if (!fragrance) {
    throw new NotFound(`Fragrance with id "${fragranceId}" not found`);
  }

  // Capitalize first letter
  const formatted = newName.charAt(0).toUpperCase() + newName.slice(1);

  // Check if another fragrance already has this name (case-insensitive)
  if (
    fragrances.some(
      (f) => f.id !== fragranceId && f.name.toLowerCase() === formatted.toLowerCase(),
    )
  ) {
    throw new BadRequest(`Fragrance "${formatted}" already exists`);
  }

  fragrance.name = formatted;
  return fragrance;
};

const remove = async (boardId: string, fragranceId: string): Promise<void> => {
  const fragrances = getOrCreateBoard(boardId);
  const index = fragrances.findIndex((f) => f.id === fragranceId);

  if (index === -1) {
    throw new NotFound(`Fragrance with id "${fragranceId}" not found`);
  }

  fragrances.splice(index, 1);
};

export const FragranceService = { getAll, create, update, remove };
