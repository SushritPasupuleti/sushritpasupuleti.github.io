const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const siteUrl = 'https://sushritpasupuleti.github.io';
const postsDir = path.join(__dirname, '..', 'public', 'blogs');
const outputPath = path.join(__dirname, '..', 'public', 'feed.xml');

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function plainText(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/[*_~`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderMarkdownAsReadableHtml(markdown, marked) {
  // RSS readers understand HTML, so render the post rather than showing its
  // Markdown source. Keep local links and images usable from the feed too.
  return marked.parse(markdown, { gfm: true }).replace(
    /(href|src)="\/(?!\/)/g,
    (_match, attribute) => `${attribute}="${siteUrl}/`,
  );
}

function publishedDate(data, filename) {
  const value = data.date || data.publishedDate;
  const parsed = value instanceof Date ? value : value ? new Date(value) : null;
  if (parsed && !Number.isNaN(parsed.getTime())) return parsed.toUTCString();
  return fs.statSync(path.join(postsDir, filename)).mtime.toUTCString();
}

async function main() {
const { marked } = await import('marked');
const posts = fs.readdirSync(postsDir)
  .filter((filename) => filename.endsWith('.md'))
  .map((filename) => {
    const { data, content } = matter(fs.readFileSync(path.join(postsDir, filename), 'utf8'));
    const slug = data.slug || filename.replace(/\.md$/, '');
    return {
      title: data.title || slug,
      slug,
      content: content.trim(),
      description: plainText(content),
      date: publishedDate(data, filename),
    };
  })
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

const now = new Date().toUTCString();
const items = posts.map((post) => {
  const url = `${siteUrl}/blogs/${encodeURIComponent(post.slug)}`;
  return `    <item>\n      <title>${xmlEscape(post.title)}</title>\n      <link>${xmlEscape(url)}</link>\n      <guid isPermaLink="true">${xmlEscape(url)}</guid>\n      <pubDate>${xmlEscape(post.date)}</pubDate>\n      <description>${xmlEscape(post.description)}</description>\n      <content:encoded><![CDATA[${renderMarkdownAsReadableHtml(post.content, marked).replace(/]]>/g, ']]]]><![CDATA[>')}]]></content:encoded>\n    </item>`;
}).join('\n');

const feed = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">\n  <channel>\n    <title>Sushrit's Blogs</title>\n    <link>${siteUrl}/blogs</link>\n    <description>Tech, programming, startups and more from Sushrit Pasupuleti.</description>\n    <language>en</language>\n    <lastBuildDate>${now}</lastBuildDate>\n    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />\n${items}\n  </channel>\n</rss>\n`;

fs.writeFileSync(outputPath, feed);
console.log(`Generated ${path.relative(process.cwd(), outputPath)} with ${posts.length} posts`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
