import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, ConfirmProvider, ErrorBoundary } from '@sos/shared';
import { App } from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider portal="teacher-student-app"><ConfirmProvider><App /></ConfirmProvider></AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);
