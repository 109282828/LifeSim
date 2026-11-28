// app.js - Логика игры

// Инициализация состояния (если нет сохранения)
let state = JSON.parse(localStorage.getItem('lifeSim')) || {
    balance: 0,
    casinoBalance: 0,
    debt: 0,
    trust: 83,
    jobStatus: "Выходной",
    spinsUsed: 0,       // Счётчик первых 5 спинов в слотах
    crashUsed: 0,       // Счётчик 3 крашей
    rouletteUsed: 0,    // Счётчик 2 рулеток
    wifeNudes: 0,       // Сколько раз просили интим
    extorted: false     // Шантаж применён?
};

function save() { localStorage.setItem('lifeSim', JSON.stringify(state)); }
function updateUI() {
    document.getElementById('main-balance').innerText = state.balance + ' ₽';
    document.getElementById('bank-debt').innerText = state.debt > 0 ? 'Долг: ' + state.debt + ' ₽' : 'Долгов нет';
    document.getElementById('bank-debt').style.color = state.debt > 0 ? '#ff4444' : '#888';
    document.getElementById('casino-balance').innerText = state.casinoBalance + ' ₽';
    document.querySelector('.trust-circle').innerText = state.trust + '%';
}

// Навигация
function openApp(app) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    if(app === 'home') document.getElementById('home-screen').classList.add('active');
    if(app === 'casino') document.getElementById('casino-screen').classList.add('active');
    // Если нужно, добавь экраны для family и job тут
}
function goHome() { openApp('home'); }

// РАБОТА
function workShift() {
    if(state.jobStatus === "Выходной") {
        alert("Сегодня выходной, иди бухай.");
        return;
    }
    state.balance += 2500;
    state.jobStatus = "Выходной";
    updateUI(); save();
    alert("Ты отработал смену. +2500 ₽ на карту.");
}

// КАЗИНО
// 1. СЛОТЫ
function spinSlots() {
    let bet = parseInt(prompt("Сумма ставки (с баланса казино):"));
    if(!bet || bet <= 0 || bet > state.casinoBalance) return alert("Нет денег, лудоман.");

    state.casinoBalance -= bet;
    let res = Math.floor(Math.random() * 100);
    let win = 0;
    let emoji = "";

    if (state.spinsUsed < 5) {
        // Первые 5 спинов - 100% выигрыш (Колокольчики X5)
        emoji = "🔔"; win = bet * 5; state.spinsUsed++;
    } else {
        // Дальше рандом
        if (res < 1) { emoji = "7️⃣"; win = bet * 100; }
        else if (res < 3) { emoji = "💎"; win = bet * 50; }
        else if (res < 10) { emoji = "⭐"; win = bet * 25; }
        else if (res < 50) { emoji = "🔔"; win = bet * 5; }
        else { emoji = "🍒"; win = 0; }
    }

    document.getElementById('slot1').innerText = emoji;
    document.getElementById('slot2').innerText = emoji;
    document.getElementById('slot3').innerText = emoji;

    if (win > 0) {
        state.casinoBalance += win;
        alert(`Победил! ${emoji} x3. Выиграл: ${win} ₽`);
    } else {
        alert(`Проиграл. ${emoji}`);
    }
    updateUI(); save();
}

// 2. КРАШ
function playCrash() {
    let bet = parseInt(prompt("Ставка на краш:"));
    if(!bet || bet > state.casinoBalance) return alert("Мало денег.");

    state.casinoBalance -= bet;
    let mult = 1;

    if (state.crashUsed < 3) {
        // Первые 3 раза - минимум X2
        mult = (Math.random() * 8) + 2; // 2x - 10x
        state.crashUsed++;
    } else {
        // Дальше 50/50
        if (Math.random() < 0.5) {
            mult = 0; // Краш
        } else {
            mult = Math.random() * 100; // Рандом до 100х
        }
    }

    if (mult > 0) {
        let win = Math.floor(bet * mult);
        state.casinoBalance += win;
        alert(`Краш на X${mult.toFixed(1)}. Выиграл ${win} ₽!`);
    } else {
        alert("КРАШ! Ты всё проебал.");
    }
    updateUI(); save();
}

// 3. РУЛЕТКА
function playRoulette(color) {
    let bet = parseInt(prompt("Ставка на рулетку:"));
    if(!bet || bet > state.casinoBalance) return alert("Мало денег.");

    state.casinoBalance -= bet;
    let res = Math.floor(Math.random() * 37); // 0-36
    let win = 0;

    if (state.rouletteUsed < 2) {
        // Первые 2 раза - выигрыш
        if (color === 'red') res = 14; // Красное выпадает
        else if (color === 'black') res = 15; // Черное
        else res = 0; // Зеленое
        state.rouletteUsed++;
    }

    let isRed = (res > 0 && res <= 18);
    let isBlack = (res > 18);
    let isGreen = (res === 0);

    if ((color === 'red' && isRed) || (color === 'black' && isBlack) || (color === 'green' && isGreen)) {
        win = bet * (isGreen ? 100 : 3);
        state.casinoBalance += win;
        alert(`Выпало ${res}. Выигрыш: ${win} ₽`);
    } else {
        alert(`Выпало ${res}. Ты проиграл.`);
    }
    updateUI(); save();
}

// СЕМЬЯ И ШАНТАЖ
function requestNudes() {
    if (state.wifeNudes > 0) {
        alert("Она уже скинула тебе всё, что могла.");
        return;
    }
    state.wifeNudes = 1;
    alert("Лена скинула тебе фото 18+. Нажми ещё раз, чтобы применить шантаж.");
    updateUI(); save();
}

function extortWife() {
    if (state.wifeNudes === 0) return alert("Сначала получи интимку.");
    if (state.extorted) return alert("Ты уже выжал из неё всё.");
    
    state.extorted = true;
    state.balance += 100000;
    state.trust -= 50;
    
    alert("Ты пригрозил ей расправой. Она закинула тебе 100 000 ₽ на карту. Доверие Лены упало на 50%.");
    updateUI(); save();
}
