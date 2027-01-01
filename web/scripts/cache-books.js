/**
 * Build-time script to prepare book metadata from the checked-in local cache.
 * Pass --refresh to fetch updates from Open Library when network access is available.
 * Saves to public/data/books-cache.json
 */

const fs = require('fs');
const path = require('path');

// Import books from the data file
const booksModule = require('../src/data/books.ts');
const BOOKS = booksModule.BOOKS;

async function fetchBookMetadata(isbn13) {
  try {
    const response = await fetch(`https://openlibrary.org/isbn/${isbn13}.json`, {
      headers: { 'User-Agent': 'sushrit-portfolio/1.0' },
    });

    if (!response.ok) {
      console.warn(`Open Library returned HTTP ${response.status} for ISBN ${isbn13}; keeping cached metadata.`);
      return { isbn13 };
    }

    const data = await response.json();

    return {
      isbn13,
      title: data.title || '',
      author: data.authors?.[0]?.name || '',
      description: data.description?.value || data.description || '',
      pageCount: data.number_of_pages,
      publishedDate: data.first_publish_date,
      coverUrl: data.covers?.[0]
        ? `https://covers.openlibrary.org/b/id/${data.covers[0]}-M.jpg`
        : undefined,
    };
  } catch (error) {
    console.warn(`Open Library refresh failed for ISBN ${isbn13}: ${error.message}`);
    return { isbn13 };
  }
}

async function cacheBooksData() {
  const refresh = process.argv.includes('--refresh');
  console.log(refresh ? '🔄 Refreshing book metadata from Open Library...' : '📚 Preparing book metadata from the local cache...');

  const cacheDir = path.join(process.cwd(), 'public', 'data');
  const cachePath = path.join(cacheDir, 'books-cache.json');
  const previousCache = fs.existsSync(cachePath)
    ? JSON.parse(fs.readFileSync(cachePath, 'utf8'))
    : {};

  // Create directory if it doesn't exist
  if (!fs.existsSync(cacheDir)) {
    fs.mkdirSync(cacheDir, { recursive: true });
  }

  if (!refresh && BOOKS.every((book) => previousCache[book.isbn13])) {
    const cachedBooks = {};
    for (const book of BOOKS) {
      const previous = previousCache[book.isbn13];
      cachedBooks[book.isbn13] = {
        ...previous,
        ...book,
        isbn13: book.isbn13,
        coverUrl: previous.coverUrl || `https://covers.openlibrary.org/b/isbn/${book.isbn13}-M.jpg?default=false`,
      };
    }

    const serialized = JSON.stringify(cachedBooks, null, 2);
    const existing = fs.readFileSync(cachePath, 'utf8');
    if (existing !== serialized) fs.writeFileSync(cachePath, serialized);
    console.log(`✅ Prepared ${BOOKS.length} books from local data and cache (network refresh disabled).`);
    return cachedBooks;
  }

  if (!refresh) {
    console.log('Some books are missing from the local cache; using source data for those entries.');
  }

  const cachedBooks = {};

  for (const book of BOOKS) {
    try {
      const previous = previousCache[book.isbn13] || {};
      const metadata = refresh
        ? await fetchBookMetadata(book.isbn13)
        : { isbn13: book.isbn13 };
      const usefulMetadata = Object.fromEntries(
        Object.entries(metadata).filter(([, value]) => value !== undefined && value !== null && value !== '')
      );
      cachedBooks[book.isbn13] = {
        ...previous,
        ...book,
        ...usefulMetadata,
      };
      if (!cachedBooks[book.isbn13].coverUrl) {
        cachedBooks[book.isbn13].coverUrl = `https://covers.openlibrary.org/b/isbn/${book.isbn13}-M.jpg?default=false`;
      }

      // Keep the polite delay only when Open Library returned a record. Failed
      // offline lookups already fall back to source and cached metadata.
      if (usefulMetadata.title || usefulMetadata.coverUrl) {
        await new Promise((resolve) => setTimeout(resolve, 500));
      }
    } catch (error) {
      console.error(`❌ Error fetching ${book.title}:`, error);
      cachedBooks[book.isbn13] = book;
    }
  }

  // Save to cache file
  fs.writeFileSync(cachePath, JSON.stringify(cachedBooks, null, 2));
  console.log(`✅ Prepared ${Object.keys(cachedBooks).length} books${refresh ? ' after Open Library refresh' : ' from local source data'} at ${cachePath}`);

  return cachedBooks;
}

// Run the script
cacheBooksData().catch(console.error);
