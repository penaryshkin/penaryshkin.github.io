(() => {
  const find = selector => document.querySelector(selector);
  if (document.body.classList.contains('home')) {
    const oldPublicationsLink = () => {
      if (location.hash === '#publications') location.replace('/math-research/#publications');
    };
    oldPublicationsLink();
    window.addEventListener('hashchange', oldPublicationsLink);
  }
  const root = document.documentElement;
  const theme = find('#theme');
  const applyTheme = dark => {
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    theme.setAttribute('aria-label', label);
    theme.title = label;
    find('meta[name="theme-color"]').content = dark ? '#111111' : '#ffffff';
  };
  applyTheme(root.dataset.theme === 'dark');
  theme.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    applyTheme(dark);
    try { localStorage.setItem('pn-theme', dark ? 'dark' : 'light'); } catch {}
  });
  find('[data-year]').textContent = new Date().getFullYear();
  const contact = find('#contact-dialog');
  if (contact.showModal) {
    const trigger = find('[data-contact]');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.addEventListener('click', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      contact.showModal();
    });
    find('.dialog-close').addEventListener('click', () => contact.close());
    contact.addEventListener('click', event => {
      if (event.target === contact) contact.close();
    });
  }
  const address = find('.address').textContent;
  for (const button of document.querySelectorAll('[data-copy]')) {
    const label = button.querySelector('span:not(.icon)');
    const status = label ? find('.dialog-feedback') : find('.copy-feedback');
    const target = label ? find('.address') : find('.email-line a');
    let timer;
    button.addEventListener('click', async () => {
      let copied = false;
      try {
        await navigator.clipboard.writeText(address);
        copied = true;
      } catch {
        const range = document.createRange();
        range.selectNodeContents(target);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        try { copied = document.execCommand('copy'); } catch {}
        if (copied) selection.removeAllRanges();
      }
      clearTimeout(timer);
      if (copied) {
        button.classList.add('copied');
        if (label) label.textContent = 'Copied';
        status.textContent = label ? '' : 'Copied';
      } else {
        status.textContent = 'Email selected. Use your device’s copy command.';
      }
      timer=setTimeout(() => {
        button.classList.remove('copied');
        if (label) label.textContent = 'Copy address';
        status.textContent = '';
      }, copied ? 2100 : 4800);
    });
  }
  const input = find('#query');
  if (!input) return;
  const clear = find('.clear');
  const message = find('.search-status');
  const normalize = text => text.normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9*]+/g, ' ').trim();
  const papers = Array.from(document.querySelectorAll('.paper'), element => {
    const link=element.querySelector('h3 a');
    const suffix=link.href.includes('/abs/') ? ' arxiv ' + link.href.split('/').pop() : '';
    return {element, text: normalize(element.querySelector('div').textContent + suffix)};
  });
  function filter() {
    const terms=normalize(input.value).split(' ').filter(Boolean);
    let count=0;
    papers.forEach(({element, text}) => {
      const show=terms.every(term => text.includes(term));
      element.hidden=!show;
      if (show) count++;
    });
    clear.hidden=!input.value;
    message.textContent = terms.length === 0 ? '' : count === 0 ?
      'No publications found. Try a title, coauthor, or year.' :
      count + ' of ' + papers.length + ' publications';
  }
  input.addEventListener('input',filter);
  clear.addEventListener('click',()=>{input.value='';filter();input.focus();});
  window.addEventListener('pageshow',filter);
  filter();
})();
