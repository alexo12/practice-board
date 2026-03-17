export type Fragrance = {
  id: string; // UUID you generate
  name: string; // e.g. "Lavender"
  // description: string; // e.g. "Calming lavender scent"
  // category: string; // e.g. "Floral"
  // createdAt: string; // ISO timestamp
  // updatedAt: string; // ISO timestamp
};

// stored as:
// key: "fragrances:123456789"
// value: [{ id: "abc", name: "Lavender", createdAt: "..." }, ...]
