/**
 * Точка входа в React-приложение.
 * Подключает глобальные CSS-эффекты, стили календаря flatpickr и монтирует главный компонент <App />
 * внутрь <div id="root"> из index.html.
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'flatpickr/dist/flatpickr.min.css'; // стандартные стили всплывающего календаря
import './effects.css'; // анимация тряски .shake и спиннер загрузки .ui-blocker
import { App } from './App';

// StrictMode в режиме разработки помогает находить баги (повторно проверяет эффекты и рендер)
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
