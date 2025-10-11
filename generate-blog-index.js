/**
 * Auto-generates blogIndex.json by scanning folders for index.html files.
 * Extracts title, date, and tags from <meta> tags if present.
 */

import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';

const contentDir = './';
const indexFile = 'blogIndex.json';
const baseURL = 'https://<your-username>.github.io/blog-content'; // 👈 replace <your-username>

function getSubdirectories(srcPath) {
  return fs.readdirSync(srcPath).filter(file =>
    fs.statSync(path.join(srcPath, file)).isDirectory()
  );
}

function extractMetadata(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const dom = new JSDOM(html);
  const doc = dom.window.document;

  const title = doc.querySelector('title')?.textContent?.trim() || 'Untitled';
  const date = doc
    .querySelector('meta[name="date"]')
    ?.getAttribute('content') || new Date().toISOString().slice(0, 10);
  const tags = doc
    .querySelector('meta[name="tags"]')
    ?.getAttribute('content')
    ?.split(',')
    .map(t => t.trim()) || [];

  return { title, date, tags };
}

const posts = getSubdirectories(contentDir)
  .filter(dir => fs.existsSync(path.join(contentDir, dir, 'index.html')))
  .map(dir => {
    const { title, date, tags } = extractMetadata(
      path.join(contentDir, dir, 'index.html')
    );
    return {
      slug: dir,
      title,
      date,
      tags,
      file: `${baseURL}/${dir}/index.html`,
    };
  })
  .sort((a, b) => new Date(b.date) - new Date(a.date));

fs.writeFileSync(indexFile, JSON.stringify(posts, null, 2));
console.log(`✅ Generated ${indexFile} with ${posts.length} posts.`);