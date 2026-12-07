import React from 'react';
import ReactDOM from 'react-dom';
import './styles/scss/index.scss';
// Preserve the artwork in development and other browsers while Safari's
// production rendering issue is investigated.
if (import.meta.env.PROD && /Version\/[\d.]+.*Safari\//.test(navigator.userAgent) && !/(?:Chrome|Chromium|CriOS|FxiOS|Edg|OPR|OPiOS|DuckDuckGo|GSA)/i.test(navigator.userAgent)) {
  document.documentElement.dataset.hideSafariTarantula = 'true';
}
const specimen = new URLSearchParams(window.location.search).get('specimen');
const isSpecimen = specimen === 'tarantula' || specimen === 'moth';
// Keep separate import factories: combining them into one conditional factory
// makes Vite's production preload analysis select only the archive's stylesheet.
const Archive = React.lazy(() => import('./App'));
const Creature = React.lazy(() => import('./components/Specimen'));
const Page = isSpecimen ? Creature : Archive;

if (isSpecimen) document.documentElement.classList.add('creature-specimen-page', `creature-specimen-page--${specimen}`);

ReactDOM.render(
  <React.Suspense fallback={null}>
    <Page kind={specimen} />
  </React.Suspense>,
  document.getElementById('root'),
);
