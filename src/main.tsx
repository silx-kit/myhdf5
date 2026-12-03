import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';

const rootElem = document.querySelector('#root')!; // eslint-disable-line @typescript-eslint/no-non-null-assertion

createRoot(rootElem).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
