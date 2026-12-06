import React from 'react';
import ReactDOM from 'react-dom/client';
import { CatalogView } from './view/CatalogView';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <CatalogView />
  </React.StrictMode>,
);