(() => {
  if (window.top !== window) return;
  const portfolioOnly = document.currentScript?.dataset.portfolioOnly === 'true';
  const root = document.createElement('div');
  root.id = 'portfolio-dev-switcher';
  const shadow = root.attachShadow({mode:'open'});
  shadow.innerHTML = `<style>
    :host{all:initial;position:fixed;bottom:1rem;right:1rem;z-index:2147483647;color-scheme:light;font:14px/1.4 system-ui,sans-serif;color:#172435}
    details{background:#fff;border:1px solid #8093a0;border-radius:10px;box-shadow:0 4px 20px #0004;max-width:min(320px,calc(100vw - 2rem))}
    summary{background:#15354a;color:white;border-radius:8px;cursor:pointer;font-weight:700;padding:.65rem .9rem;list-style:none}
    summary::-webkit-details-marker{display:none} summary:focus-visible,a:focus-visible{outline:3px solid #f1a800;outline-offset:2px}
    nav{display:grid;gap:.1rem;padding:.5rem;max-height:min(70vh,600px);overflow:auto} nav details{border:0;box-shadow:none;border-radius:0} nav details summary{background:#f0f5f6;color:#123149;padding:.4rem .55rem;font-weight:600} nav details div{display:grid;padding-left:.6rem} a{color:#123149;text-decoration:none;padding:.45rem .55rem;border-radius:5px}a:hover,a[aria-current=page]{background:#e4f3f5}small{display:block;color:#536575;padding:.2rem .55rem}
  </style><details><summary>Dev pages</summary><nav aria-label="Development pages"><small>Local development only</small>
  <a href="/">Current portfolio</a><a href="/2019/">2019 portfolio</a><a href="/projects/">Original projects</a><a href="/me/">Application link · /me</a>${[['en','English'],['pt-BR','Português']].map(([locale,label])=>`<details><summary>${label}</summary><div><a href="${locale === 'en' ? '/' : '/pt-BR/'}">Home</a><a href="/${locale}/about/">About</a><a href="/${locale}/work/">Work</a><a href="/${locale}/journal/">Journal</a><a href="/${locale}/workbench/">Workbench</a>${[['design-systems','Design systems'],['frontend-performance','Frontend performance'],['data-visualization','Data visualization'],['creative-engineering','Creative engineering']].map(([slug,title])=>`<a href="/${locale}/work/${slug}/">${title}</a>`).join('')}</div></details>`).join('')}${portfolioOnly ? '' : '<a href="/resume">Résumé &amp; audit</a>'}</nav></details>`;
  const current = [...shadow.querySelectorAll('a')].find(a => a.pathname === location.pathname || (a.pathname !== '/' && `${a.pathname}/` === location.pathname));
  current?.setAttribute('aria-current','page');
  shadow.addEventListener('keydown', event => { if (event.key === 'Escape') { const panel=shadow.querySelector('details'); panel.open=false; panel.querySelector('summary').focus(); } });
  document.body.append(root);
})();
