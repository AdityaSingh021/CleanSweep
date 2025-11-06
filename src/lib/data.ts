// This file is no longer the primary source of checklist data, 
// but can be kept for reference or future features.

export type ChecklistItemType = {
  id: string;
  label: string;
  category: string;
};

export const DEFAULT_CHECKLIST: ChecklistItemType[] = [
  { id: '1', label: 'Floors are clean and dry', category: 'General' },
  { id: '2', label: 'Trash bins are empty', category: 'General' },
  { id: '3', label: 'Surfaces are wiped and dust-free', category: 'General' },
  { id: '4', label: 'No clutter or items out of place', category: 'General' },
  { id: '5', label: 'Toilet is clean and sanitized', category: 'Bathroom' },
  { id: '6', label: 'Sink and countertop are clean', category: 'Bathroom' },
  { id: '7', label: 'Mirror is clean and streak-free', category: 'Bathroom' },
  { id: '8', label: 'Soap and paper towels are stocked', category: 'Bathroom' },
];
