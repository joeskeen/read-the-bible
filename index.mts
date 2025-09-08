#!/usr/bin/env node

import {readFileSync} from 'fs';
import {createReadingProgram} from './create-reading-program.mts';

const holyBible = JSON.parse(readFileSync('./bible-meta.json').toString());

createReadingProgram({
  works: holyBible,
  endDate: new Date('31 December 2025'),
  wordsPerDay: 1000,
  startingPoint: {
    volume: 'New Testament',
    book: 'James',
    chapter: 1,
    verse: 5
  }
});
