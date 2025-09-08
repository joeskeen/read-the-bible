#!/usr/bin/env node

import {readFileSync, writeFileSync} from 'fs';
import {inspect} from 'util';
import chalk from 'chalk';

const bible = JSON.parse(readFileSync('./bible.json').toString());

for (let volume of bible.volumes) {
  volume.name = volume.volumeName
  if ('volumeName' in volume) delete volume.volumeName;
  for (let book of volume.books) {
    if ('id' in book) delete book.id;
    if ('chapterCount' in book) delete book.chapterCount;
    for (let chapter of book.chapters) {
      if ('volume' in chapter) delete chapter.volume;
      if ('book' in chapter) delete chapter.book;
      console.log(`${volume.volumeName} > ${book.name} > ${chapter.number}`);
      for (let verse of chapter.verses) {
        if ('text' in verse) delete verse.text;
        verse.verse = verse.number;
        if ('number' in verse) delete verse.number;
        verse.words = verse.wordCount;
        if ('wordCount' in verse) delete verse.wordCount;
      }
    }
  }
}

writeFileSync('bible-stats.json', JSON.stringify(bible));
