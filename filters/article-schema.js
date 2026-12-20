const titleCase = require('./title-case.js');
const site = require('../src/globals/site.json');

const isoDay = (date) => new Date(date).toISOString().slice(0, 10);

// schema.org BlogPosting for a post, as JSON safe to place inside a <script>.
module.exports = ({ title, excerpt, date, updatedDate, url, image, tags }) => {
  const author = {
    '@type': 'Person',
    '@id': `${site.url}${site.author.aboutPath}#author`,
    name: site.author.name,
    url: site.author.url,
    sameAs: site.author.profiles,
  };

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: titleCase(title),
    description: excerpt || undefined,
    // These arrive from templates as SafeString objects, not plain strings.
    url: String(url),
    mainEntityOfPage: String(url),
    image: image ? String(image) : undefined,
    datePublished: isoDay(date),
    dateModified: isoDay(updatedDate || date),
    inLanguage: 'en',
    license: site.contentLicense.url,
    keywords: (tags || []).filter((tag) => tag !== 'post'),
    author,
    publisher: { '@id': author['@id'] },
    isPartOf: { '@type': 'Blog', name: site.name, url: `${site.url}/` },
  };

  // A literal </script> in a title would end the block early.
  return JSON.stringify(schema).replace(/</g, '\\u003c');
};
