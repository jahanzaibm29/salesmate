import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { SalesMateApp } from '@salesmate/foundation';
import { appConfig } from './business.config';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SalesMateApp app={appConfig} />
  </StrictMode>,
);
