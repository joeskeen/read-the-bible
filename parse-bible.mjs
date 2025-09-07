#!/usr/bin/env node
import { readFileSync } from 'fs';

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
  volume.books.push({ id: curr.id, name: curr.name, chapterCount: curr.numberOfChapters });
  return prev;
},[
  {volumeName: 'Old Testament', books: []},
  {volumeName: 'New Testament', books: []}
]);

volumes.forEach(console.log);
