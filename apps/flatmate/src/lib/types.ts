import type { Compatibility } from './compat';

export type ProfileView = {
  id: string;
  name: string;
  age: number | null;
  gender: string;
  occupation: string;
  city: string;
  area: string;
  budgetMin: number;
  budgetMax: number;
  moveInDate: string | null;
  bio: string;
  photoUrl: string;
  cleanliness: number;
  sleepSchedule: string;
  cooking: string;
  diet: string;
  smoking: string;
  drinking: string;
  guests: number;
  noiseTolerance: number;
  privacy: number;
  choreSharing: number;
  preferredGender: string;
  accommodation: string;
  interests: string[];
  isDemo: boolean;
};

export type ProfileCard = ProfileView & { compat: Compatibility | null };

