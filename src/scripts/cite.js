// Copy buttons in a post's "Cite this post" box. They stay hidden without JS.
export const handleCitations = () => {
  const actions = document.querySelector('.cite-actions');
  if (!actions || !navigator.clipboard) return;

  actions.hidden = false;
  for (const button of actions.querySelectorAll('button[data-copy]')) {
    const label = button.textContent;
    let reset;
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = 'Copied';
      } catch {
        button.textContent = 'Copy failed';
      }
      clearTimeout(reset);
      reset = setTimeout(() => (button.textContent = label), 1500);
    });
  }
};
