import React from 'react';
import ReactDOM from 'react-dom';
import './styles/scss/index.scss';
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
