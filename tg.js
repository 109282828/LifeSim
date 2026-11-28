// Подключаем SDK Telegram
const tg = window.Telegram.WebApp;
tg.expand(); // Разворачиваем на весь экран
tg.enableClosingConfirmation(); // Чтобы случайно не закрыть

// Настройка цветов под темную тему
document.documentElement.style.setProperty('--tg-theme-bg-color', '#1a1b26');
