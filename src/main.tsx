import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);

// PWA chỉ đăng ký trên Web công khai. Android (Capacitor, hostname localhost)
// và Electron (file:// hoặc máy chủ nội bộ) đã có vỏ ứng dụng riêng.
if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  window.location.protocol === 'https:' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
      .catch(() => {
        // Ứng dụng vẫn chạy bình thường nếu trình duyệt không cho đăng ký PWA.
      });
  });
}
