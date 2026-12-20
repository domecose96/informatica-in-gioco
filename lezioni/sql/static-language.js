(() => {
  const lang = SQL_I18N.lang;
  const translate = value => {
    const key = value.trim();
    const pair = SQL_STATIC_TRANSLATIONS[key];
    return pair && lang !== 'it'
      ? value.replace(key, () => pair[lang === 'en' ? 0 : 1])
      : SQL_I18N.t(value);
  };
  if (lang !== 'it') {
    document.title = translate(document.title);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement.closest('script,style,code,#languageMenu,.brand')) {
        node.nodeValue = translate(node.nodeValue);
      }
    }
    document.querySelectorAll('[aria-label]').forEach(el => {
      if (!el.closest('#languageMenu')) el.setAttribute('aria-label', translate(el.getAttribute('aria-label')));
    });
  }
  SQL_I18N.init();
})();
