#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'fs';
import { inspect } from 'util';

/*
const translationsEndpoint = 'https://bible.helloao.org/api/available_translations.json';
const tResponse = await fetch(translationsEndpoint);
const translations = (await tResponse.json()).translations
  .filter(t => t.language === 'eng');
  
console.log(translations.map(t => ({name:t.englishName, id: t.id})));
*/


const targetVersion = 'eng_kjv';
const booksEndpoint = `https://bible.helloao.org/api/${targetVersion}/books.json`;
console.log(booksEndpoint);
const cResponse = await fetch(booksEndpoint);
const books = (await cResponse.json()).books;

const volumes = books.reduce((prev,curr)=>{
  const volume = curr.order < 40 ? prev[0] : prev[1];
  volume.books.push({ id: curr.id, name: curr.name, chapterCount: curr.numberOfChapters, chapters: [] });
  return prev;
},[
  {volumeName: 'Old Testament', books: []},
  {volumeName: 'New Testament', books: []}
]);

for(let volume of volumes) {
  for(let book of volume.books) {
    for(let i = 1; i <= book.chapterCount; i++) {
      const title = `${volume.volumeName} > ${book.name} > Chapter ${i}`;
      console.log(`${title}...`);
      
      const chapterEndpoint = `https://bible.helloao.org/api/${targetVersion}/${book.id}/${i}.json`;
      const cResponse = await fetch(chapterEndpoint);
      const chapter = (await cResponse.json()).chapter.content;
      const verses = chapter
        .filter(c => c.type === 'verse')
        .map(v => ({
          number: v.number,
          text: v.content.map(x => typeof x === 'string' ? x : x.text).join('\n')
        }))
        .map(v => ({
          ...v,
          wordCount: v.text.replaceAll('-','')
            .replaceAll(/[^A-Za-z0-9]+/g, ' ')
            .trim()
            .split(' ')
            .filter(x => !!x)
            .length
        }));
      
      book.chapters.push({
        volume: volume.volumeName,
        book: book.name,
        chapter: i,
        verses: verses
      });
    }
  }
}

const bible = {
  volumes
};

writeFileSync('bible.json', JSON.stringify(bible, null, 2));

