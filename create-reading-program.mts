import { isBefore, differenceInDays, addDays, startOfDay, lightFormat } from 'date-fns';

export interface Verse {
  verse: number;
  words: number;
}

export interface Chapter {
  chapter: number;
  verses: Verse[];
}

export interface Book {
  name: string;
  chapters: Chapter[];
}

export interface Volume {
  name: string;
  books: Book[];
}

export interface Works {
  name?: string;
  volumes: Volume[];
}

export interface ReadingProgramParams {
  works: Works;
  startDate?: Date;
  endDate?: Date;
  wordsPerDay?: number;
  startingPoint?: {
    volume: string;
    book: string;
    chapter?: number;
    verse?: number;
  }
}

export function createReadingProgram(params: ReadingProgramParams) {
  if (!params.works) {
    throw new Error('params.works is required');
  }
  const works = params.works;
  if (!params.startDate || isBefore(params.startDate, new Date())) {
    params.startDate = new Date();
  }
  if (!params.endDate && !params.wordsPerDay) {
    throw new Error('You must specify either params.endDate or params.wordsPerDay.');
  }
  
  const startingVolume = params.startingPoint?.volume ? params.works.volumes.find(v => v.name === params.startingPoint.volume) : works.volumes[0];
  if (!startingVolume) {
    throw new Error(`Invalid starting volume ${params.startingPoint?.volume}`);
  }
  
  const startingBook = params.startingPoint?.book ? startingVolume.books.find(b => b.name === params.startingPoint.book) : startingVolume.books[0];
  if (!startingBook) {
    throw new Error(`Invalid starting book ${params.startingPoint?.book}`);
  }
  
  const startingChapter = params.startingPoint?.chapter ? startingBook.chapters[params.startingPoint.chapter - 1] : startingBook.chapters[0];
  if (!startingChapter) {
    throw new Error(`Invalid starting chapter ${params.startingPoint?.chapter}`);
  }
  const startingVerse = params.startingPoint?.verse ? startingChapter.verses[params.startingPoint.verse - 1] : startingChapter.verses[0];
  if (!startingVerse) {
    throw new Error(`Invalid starting verse ${params.startingPoint?.verse}`);
  }
  
  console.log('Starting point:', formatReference(startingBook.name, startingChapter.chapter, startingVerse.verse));
  
  let remainingWords = 0;
  for(let volumeIdx = works.volumes.indexOf(startingVolume); volumeIdx < works.volumes.length; volumeIdx++) {
    const volume = works.volumes[volumeIdx];
    for(let bookIdx = volume === startingVolume ? volume.books.indexOf(startingBook) : 0; bookIdx < volume.books.length; bookIdx++) {
      const book = volume.books[bookIdx];
      for(let chapterIdx = book === startingBook ? book.chapters.indexOf(startingChapter) : 0; chapterIdx < book.chapters.length; chapterIdx++) {
        const chapter = book.chapters[chapterIdx];
        for(let verseIdx = chapter === startingChapter ? chapter.verses.indexOf(startingVerse) : 0; verseIdx < chapter.verses.length; verseIdx++) {
          const verse = chapter.verses[verseIdx];
          remainingWords += verse.words;
        }
      }
    }
  }
  
  console.log('Words remaining:', remainingWords);
  if (params.endDate) {
    const remainingDays = differenceInDays(params.endDate, params.startDate);
    console.log('Days remaining until end date:', remainingDays);
    const wordsPerDay = Math.ceil(remainingWords / remainingDays);
    console.log(`If you read ${wordsPerDay} words per day.\n`);
  }
  if (params.wordsPerDay) {
    const remainingDays = Math.ceil(remainingWords / params.wordsPerDay);
    console.log('Days left until all words read:', remainingDays);
    const endDay = startOfDay(addDays(new Date(), remainingDays));
    console.log('Finishing on:', lightFormat(endDay, 'M/d/y'));
  }
  // figure out how many words per day if end date is set
  // figure out when done if words per day is set
  // if both are set, return both plans?
}

export function formatReference(book: string, chapter?: number, verse?: number) {
  let reference = book;
  if (chapter) {
    reference += " " + chapter;
  }
  if (verse) {
    reference += ":" + verse;
  }
  return reference;
}
