const titleCase = require('./title-case.js');
const site = require('../src/globals/site.json');

// Characters BibTeX would otherwise read as markup.
const escapeBibtex = (text) => text.replace(/([&%$#_{}])/g, '\\$1');

// Ready-to-paste references to a post: a plain sentence, a Markdown link short
// enough for a chat answer, and BibTeX for papers.
module.exports = (title, date, url) => {
  const published = new Date(date);
  const name = titleCase(title);
  const day = published.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const iso = published.toISOString().slice(0, 10);
  const slug = new URL(url).pathname.replace(/^\/|\/$/g, '');

  return {
    date: day,
    text: `${site.author.name}, "${name}", ${site.name}, ${day}. ${url}`,
    markdown: `[${site.author.name}, ${site.name}](${url})`,
    bibtex: [
      `@online{anirudha${iso.slice(0, 4)}-${slug},`,
      `  author = {${site.author.name}},`,
      `  title = {{${escapeBibtex(name)}}},`,
      `  organization = {${site.name}},`,
      `  date = {${iso}},`,
      `  year = {${iso.slice(0, 4)}},`,
      `  url = {${url}}`,
      '}',
    ].join('\n'),
  };
};
