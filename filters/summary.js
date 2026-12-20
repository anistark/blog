const LIMIT = 180;

// One line of an excerpt for llms.txt: whole sentences while they fit, or a
// first sentence cut at a word when it alone is too long.
module.exports = (excerpt) => {
  const text = String(excerpt || '').replace(/\s+/g, ' ').trim();
  if (text.length <= LIMIT) return text;

  let summary = '';
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const next = summary ? `${summary} ${sentence}` : sentence;
    if (next.length > LIMIT) break;
    summary = next;
  }

  return summary || `${text.slice(0, LIMIT).replace(/\s+\S*$/, '').replace(/[,;:–—-]+$/, '')}…`;
};
