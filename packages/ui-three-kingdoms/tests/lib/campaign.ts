import { readFileSync } from 'fs';
import { resolve } from 'path';

const { id, chapters } = JSON.parse(
  readFileSync(
    resolve(__dirname, '../../../three-kingdoms/package.json'),
    'utf8'
  )
)['civ-clone'].campaign as {
  id: string;
  chapters: { id: string; set: string; seat: string }[];
};

/** The campaign, and its chapters, as the renderer finds them. */
export const CAMPAIGN = id,
  CHAPTERS = chapters;
