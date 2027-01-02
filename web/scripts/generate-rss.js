const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const matter = require('gray-matter');

const siteUrl = 'https://sushritpasupuleti.github.io';
const postsDir = path.join(__dirname, '..', 'public', 'blogs');
const outputPath = path.join(__dirname, '..', 'public', 'feed.xml');
const diagramOutputDir = path.join(__dirname, '..', 'public', 'assets', 'rss-diagrams');

function renderMermaidDiagrams(markdown, slug, title, tempDir, generatedImages) {
  let diagramIndex = 0;
  return markdown.replace(/^```mermaid[ \t]*\r?\n([\s\S]*?)^```[ \t]*$/gm, (_block, source) => {
    diagramIndex += 1;
    const basename = `${slug}-diagram-${diagramIndex}`;
    const inputPath = path.join(tempDir, `${basename}.mmd`);
    const outputPath = path.join(diagramOutputDir, `${basename}.png`);
    fs.writeFileSync(inputPath, source.trim());

    const result = spawnSync(path.join(__dirname, '..', 'node_modules', '.bin', 'mmdc'), [
      '--input', inputPath,
      '--output', outputPath,
      '--outputFormat', 'png',
      '--size', '900',
      '--scale', '2',
      '--theme', 'neutral',
      '--backgroundColor', 'white',
      '--quiet',
    ], { encoding: 'utf8' });

    if (result.error || result.status !== 0) {
      const detail = result.error?.message || result.stderr || result.stdout || `exit code ${result.status}`;
      throw new Error(`Could not render Mermaid diagram ${diagramIndex} in ${slug}: ${detail}`);
    }

    const filename = path.basename(outputPath);
    const imageHeader = fs.readFileSync(outputPath).subarray(16, 24);
    const imageWidth = imageHeader.readUInt32BE(0);
    const displayWidth = Math.min(imageWidth, 900);
    generatedImages.add(filename);
    return `<p><img src="/assets/rss-diagrams/${filename}" alt="${xmlEscape(title)} diagram ${diagramIndex}" width="${displayWidth}" style="display:block;width:100%;max-width:${displayWidth}px;height:auto;" /></p>`;
  });
}

function removeStaleDiagrams(generatedImages) {
  for (const filename of fs.readdirSync(diagramOutputDir)) {
    if (filename.endsWith('.png') && !generatedImages.has(filename)) {
      fs.unlinkSync(path.join(diagramOutputDir, filename));
    }
  }
}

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
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-rss-mermaid-'));
const generatedImages = new Set();
fs.mkdirSync(diagramOutputDir, { recursive: true });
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

try {
  for (const post of posts) {
    post.feedContent = renderMermaidDiagrams(post.content, post.slug, post.title, tempDir, generatedImages);
  }
  removeStaleDiagrams(generatedImages);
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

const now = new Date().toUTCString();
const items = posts.map((post) => {
  const url = `${siteUrl}/blogs/${encodeURIComponent(post.slug)}`;
  return `    <item>\n      <title>${xmlEscape(post.title)}</title>\n      <link>${xmlEscape(url)}</link>\n      <guid isPermaLink="true">${xmlEscape(url)}</guid>\n      <pubDate>${xmlEscape(post.date)}</pubDate>\n      <description>${xmlEscape(post.description)}</description>\n      <content:encoded><![CDATA[${renderMarkdownAsReadableHtml(post.feedContent, marked).replace(/]]>/g, ']]]]><![CDATA[>')}]]></content:encoded>\n    </item>`;
}).join('\n');

const feed = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">\n  <channel>\n    <title>Sushrit's Blogs</title>\n    <link>${siteUrl}/blogs</link>\n    <description>Tech, programming, startups and more from Sushrit Pasupuleti.</description>\n    <language>en</language>\n    <lastBuildDate>${now}</lastBuildDate>\n    <atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml" />\n${items}\n  </channel>\n</rss>\n`;

fs.writeFileSync(outputPath, feed);
console.log(`Generated ${path.relative(process.cwd(), outputPath)} with ${posts.length} posts`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
