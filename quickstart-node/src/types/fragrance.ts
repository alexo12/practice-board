export type Fragrance = {
  id: string; // UUID you generate
  name: string; // e.g. "Lavender"
  createdAt: string; // ISO timestamp
};

// stored as:
// key: "fragrances:123456789"
// value: [{ id: "abc", name: "Lavender", createdAt: "..." }, ...]
