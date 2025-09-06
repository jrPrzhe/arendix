import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  /* Предотвращение мерцания при загрузке */
  html {
    background-color: #1a1a1a;
  }

  body[data-theme="dark"] {
    background-color: #1a1a1a !important;
    color: #ffffff !important;
  }

  #root {
    background-color: var(--bg-primary);
    color: var(--text-primary);
    min-height: 100vh;
  }

  /* Предотвращение мерцания при загрузке */
  #root:empty {
    background-color: #1a1a1a;
  }

  /* Темная тема по умолчанию */
  :root {
    /* Темная тема */
    --bg-primary: #1a1a1a;
    --bg-primary-rgb: 26, 26, 26;
    --bg-secondary: #2d2d2d;
    --bg-secondary-rgb: 45, 45, 45;
    --bg-tertiary: #404040;
    --bg-tertiary-rgb: 64, 64, 64;
    --bg-card: #2d2d2d;
    --bg-card-rgb: 45, 45, 45;
    --bg-overlay: rgba(0, 0, 0, 0.7);
    
    --text-primary: #ffffff;
    --text-primary-rgb: 255, 255, 255;
    --text-secondary: #b3b3b3;
    --text-secondary-rgb: 179, 179, 179;
    --text-muted: #808080;
    --text-muted-rgb: 128, 128, 128;
    --text-inverse: #1a1a1a;
    --text-inverse-rgb: 26, 26, 26;
    
    --border-primary: #404040;
    --border-primary-rgb: 64, 64, 64;
    --border-secondary: #4d4d4d;
    --border-secondary-rgb: 77, 77, 77;
    --border-accent: #4d9fff;
    --border-accent-rgb: 77, 159, 255;
    
    --accent-primary: #4d9fff;
    --accent-primary-rgb: 77, 159, 255;
    --accent-secondary: #a855f7;
    --accent-secondary-rgb: 168, 85, 247;
    --accent-success: #22c55e;
    --accent-success-rgb: 34, 197, 94;
    --accent-warning: #eab308;
    --accent-warning-rgb: 234, 179, 8;
    --accent-danger: #ef4444;
    --accent-danger-rgb: 239, 68, 68;
    --accent-info: #06b6d4;
    --accent-info-rgb: 6, 182, 212;
    
    --shadow-sm: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.3);
    --shadow-md: 0 0.5rem 1rem rgba(0, 0, 0, 0.4);
    --shadow-lg: 0 1rem 3rem rgba(0, 0, 0, 0.5);
    
    --radius-sm: 0.25rem;
    --radius-md: 0.375rem;
    --radius-lg: 0.5rem;
    --radius-xl: 0.75rem;
  }

  [data-theme="light"] {
    /* Светлая тема */
    --bg-primary: #ffffff;
    --bg-primary-rgb: 255, 255, 255;
    --bg-secondary: #f8f9fa;
    --bg-secondary-rgb: 248, 249, 250;
    --bg-tertiary: #e9ecef;
    --bg-tertiary-rgb: 233, 236, 239;
    --bg-card: #ffffff;
    --bg-card-rgb: 255, 255, 255;
    --bg-overlay: rgba(0, 0, 0, 0.5);
    
    --text-primary: #212529;
    --text-primary-rgb: 33, 37, 41;
    --text-secondary: #6c757d;
    --text-secondary-rgb: 108, 117, 125;
    --text-muted: #adb5bd;
    --text-muted-rgb: 173, 181, 189;
    --text-inverse: #ffffff;
    --text-inverse-rgb: 255, 255, 255;
    
    --border-primary: #dee2e6;
    --border-primary-rgb: 222, 226, 230;
    --border-secondary: #e9ecef;
    --border-secondary-rgb: 233, 236, 239;
    --border-accent: #007bff;
    --border-accent-rgb: 0, 123, 255;
    
    --accent-primary: #007bff;
    --accent-primary-rgb: 0, 123, 255;
    --accent-secondary: #6f42c1;
    --accent-secondary-rgb: 111, 66, 193;
    --accent-success: #28a745;
    --accent-success-rgb: 40, 167, 69;
    --accent-warning: #ffc107;
    --accent-warning-rgb: 255, 193, 7;
    --accent-danger: #dc3545;
    --accent-danger-rgb: 220, 53, 69;
    --accent-info: #17a2b8;
    --accent-info-rgb: 23, 162, 184;
    
    --shadow-sm: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.075);
    --shadow-md: 0 0.5rem 1rem rgba(0, 0, 0, 0.15);
    --shadow-lg: 0 1rem 3rem rgba(0, 0, 0, 0.175);
  }

  [data-theme="dark"] {
    /* Темная тема */
    --bg-primary: #1a1a1a;
    --bg-primary-rgb: 26, 26, 26;
    --bg-secondary: #2d2d2d;
    --bg-secondary-rgb: 45, 45, 45;
    --bg-tertiary: #404040;
    --bg-tertiary-rgb: 64, 64, 64;
    --bg-card: #2d2d2d;
    --bg-card-rgb: 45, 45, 45;
    --bg-overlay: rgba(0, 0, 0, 0.7);
    
    --text-primary: #ffffff;
    --text-primary-rgb: 255, 255, 255;
    --text-secondary: #b3b3b3;
    --text-secondary-rgb: 179, 179, 179;
    --text-muted: #808080;
    --text-muted-rgb: 128, 128, 128;
    --text-inverse: #1a1a1a;
    --text-inverse-rgb: 26, 26, 26;
    
    --border-primary: #404040;
    --border-primary-rgb: 64, 64, 64;
    --border-secondary: #4d4d4d;
    --border-secondary-rgb: 77, 77, 77;
    --border-accent: #4d9fff;
    --border-accent-rgb: 77, 159, 255;
    
    --accent-primary: #4d9fff;
    --accent-primary-rgb: 77, 159, 255;
    --accent-secondary: #a855f7;
    --accent-secondary-rgb: 168, 85, 247;
    --accent-success: #22c55e;
    --accent-success-rgb: 34, 197, 94;
    --accent-warning: #eab308;
    --accent-warning-rgb: 234, 179, 8;
    --accent-danger: #ef4444;
    --accent-danger-rgb: 239, 68, 68;
    --accent-info: #06b6d4;
    --accent-info-rgb: 6, 182, 212;
    
    --shadow-sm: 0 0.125rem 0.25rem rgba(0, 0, 0, 0.3);
    --shadow-md: 0 0.5rem 1rem rgba(0, 0, 0, 0.4);
    --shadow-lg: 0 1rem 3rem rgba(0, 0, 0, 0.5);
  }

  /* Дополнительные стили для модального окна деталей бронирования */
  .modal-overlay {
    transition: opacity 0.3s ease, visibility 0.3s ease;
  }

  .modal-overlay.show {
    opacity: 1;
    visibility: visible;
  }

  .modal-overlay.hide {
    opacity: 0;
    visibility: hidden;
  }

  /* Темная тема для модального окна */
  body.dark-mode {
    background-color: #121212;
    color: #e0e0e0;
  }

  body.dark-mode .modal-content {
    background: #1e1e1e;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  }

  body.dark-mode .modal-title {
    color: #e0e0e0;
  }

  body.dark-mode .close-button {
    color: #aaa;
  }

  body.dark-mode .close-button:hover {
    color: #ccc;
  }

  body.dark-mode .tab {
    color: #aaa;
  }

  body.dark-mode .tab.active {
    color: #4d90ff;
  }

  body.dark-mode .tab-container {
    border-bottom: 1px solid #444;
  }

  body.dark-mode .info-label {
    color: #aaa;
  }

  body.dark-mode .info-value {
    color: #e0e0e0;
  }

  body.dark-mode .status-success {
    background-color: #2d7a4c;
    color: #c3e6cb;
  }

  body.dark-mode .actions {
    border-top: 1px solid #444;
  }

  body.dark-mode .action-btn:hover {
    box-shadow: 0 2px 6px rgba(0,0,0,0.3);
  }

  body.dark-mode .date-info {
    color: #aaa;
  }

  body.dark-mode .contract-section {
    border-top: 1px solid #444;
  }

  body.dark-mode .contract-header {
    color: #e0e0e0;
  }

  body.dark-mode .contract-status {
    color: #aaa;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    line-height: 1.6;
    color: var(--text-primary);
    background-color: var(--bg-primary);
    transition: background-color 0.3s ease, color 0.3s ease;
  }

  a {
    text-decoration: none;
    color: inherit;
  }

  button {
    cursor: pointer;
    border: none;
    outline: none;
    font-family: inherit;
  }

  img {
    max-width: 100%;
    height: auto;
  }

  /* Плавные переходы для всех элементов */
  * {
    transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
  }

  /* Скроллбар */
  ::-webkit-scrollbar {
    width: 8px;
  }

  ::-webkit-scrollbar-track {
    background: var(--bg-secondary);
  }

  ::-webkit-scrollbar-thumb {
    background: var(--border-primary);
    border-radius: var(--radius-sm);
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--text-secondary);
  }

  /* Дополнительные стили для темной темы */
  body[data-theme="dark"] ::-webkit-scrollbar-track {
    background: #2d2d2d;
  }

  body[data-theme="dark"] ::-webkit-scrollbar-thumb {
    background: #404040;
  }

  body[data-theme="dark"] ::-webkit-scrollbar-thumb:hover {
    background: #b3b3b3;
  }
`;
