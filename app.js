let state = JSON.parse(localStorage.getItem('lifeSim')) || {
    balance: 15000, // Стартовый баланс 15к
    casinoBalance: 0, creditDebt: 0, creditInterest: 0,
    daysNoPay: 0, trust: 83, jobStatus: "Выходной",
    spinsUsed: 0, crashUsed: 0, rouletteUsed: 0,
    wifeNudes: 0, extorted: false, hasHouse: false, hasCar: false,
    hasBusiness: false, crypto: 0, cryptoPrice: 50000, messages: [],
    nudesSent: false
};

function save() { localStorage.setItem('lifeSim', JSON.stringify(state)); }
function updateUI() {
    document.getElementById('main-balance').innerText = Math.floor(state.balance) + ' ₽';
    let totalDebt = state.creditDebt + state.creditInterest;
    let debtEl = document.getElementById('bank-debt');
    if (totalDebt > 0) { debtEl.innerText = `Долг: ${Math.floor(totalDebt)} ₽`; debtEl.style.color = '#ff453a'; }
    else { debtEl.innerText = 'Долгов нет'; debtEl.style.color = '#888'; }
    let casBal = document.getElementById('casino-balance');
    if(casBal) casBal.innerText = Math.floor(state.casinoBalance) + ' ₽';
    document.getElementById('family-trust').innerText = Math.floor(state.trust) + '%';
    let jobStatus = document.getElementById('job-status');
    if(jobStatus) jobStatus.innerText = state.jobStatus;
    let cryptoBal = document.getElementById('crypto-balance');
    if(cryptoBal) cryptoBal.innerText = `У тебя: ${state.crypto.toFixed(4)} BTC (${Math.floor(state.crypto * state.cryptoPrice)} ₽)`;
    
    if(state.messages.length > 0) {
        let last = state.messages[state.messages.length-1];
        let lastEl = document.getElementById('last-msg');
        if(lastEl) lastEl.innerText = last.image ? '[Фото]' : (last.text || '...');
    }
}

function pushNotify(title, body) {
    let cont = document.getElementById('notification-container');
    let el = document.createElement('div');
    el.className = 'push-notification';
    el.innerHTML = `<div class="push-title">${title}</div><div class="push-body">${body}</div>`;
    cont.appendChild(el);
    setTimeout(() => el.remove(), 5000);
}

function openApp(app) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    let el = document.getElementById(app === 'home' ? 'home-screen' : app + '-screen');
    if(el) el.classList.add('active');
    updateUI();
}
function goHome() { openApp('home'); }

// ЧАТЫ
function openChat(name) {
    openApp('chat-window');
    renderMessages();
}

function renderMessages() {
    let container = document.getElementById('messages-container');
    container.innerHTML = '';
    state.messages.forEach(m => {
        let div = document.createElement('div');
        div.className = 'msg ' + (m.mine ? 'mine' : 'theirs');
        if(m.image) {
            div.innerHTML = `<img src="${m.image}" alt="photo" onerror="this.src='https://picsum.photos/300/400?random=1'">`;
        } else {
            div.innerText = m.text;
        }
        container.appendChild(div);
    });
    setTimeout(() => { container.scrollTop = container.scrollHeight; }, 50);
}

function handleEnter(e) {
    if(e.key === 'Enter') sendMessage();
}

function sendMessage() {
    let input = document.getElementById('chat-input');
    let text = input.value.trim();
    if(!text) return;
    
    state.messages.push({ text: text, mine: true });
    input.value = '';
    save(); renderMessages();
    
    setTimeout(() => {
        let lowerText = text.toLowerCase();
        
        if (lowerText.includes('фото') || lowerText.includes('интим') || lowerText.includes('скинь')) {
            if(!state.nudesSent) {
                state.nudesSent = true;
                state.wifeNudes = 1;
                state.messages.push({ text: "Держи... только никому не показывай", mine: false });
                state.messages.push({ image: "https://images.unsplash.com/photo-1617195737543-990018bf7a28?q=80&w=500&auto=format&fit=crop", mine: false });
                pushNotify("Лена", "Фото получено.");
            } else {
                state.messages.push({ text: "Я тебе уже всё скинула, хватит.", mine: false });
            }
        } else if (lowerText.includes('деньги') || lowerText.includes('дай') || lowerText.includes('переведи')) {
            state.messages.push({ text: "У меня нет денег, ты всё проиграл!", mine: false });
        } else {
            let replies = ["Ты опять в казино?", "Когда домой?", "Нам надо поговорить.", "Я устала от этого..."];
            state.messages.push({ text: replies[Math.floor(Math.random() * replies.length)], mine: false });
        }
        save(); renderMessages(); updateUI();
    }, 1500);
}

function triggerExtort() {
    if (state.wifeNudes === 0) return pushNotify("Лена", "У тебя нет фото, чтобы шантажировать.");
    if (state.extorted) return pushNotify("Лена", "Она уже всё отдала.");
    
    state.extorted = true; state.balance += 100000; state.trust -= 50;
    state.messages.push({ text: "Переведи 100к или я скину фото твоей маме", mine: true });
    save(); renderMessages();
    
    setTimeout(() => {
        state.messages.push({ text: "Ты монстр... я перевела...", mine: false });
        pushNotify("Шантаж", "Лена закинула 100 000 ₽. Доверие -50%.");
        save(); renderMessages(); updateUI();
    }, 2000);
}

// КАЗИНО
function depositCasino() {
    let amount = parseInt(prompt("Сколько перевести в кассу казино с карты?"));
    if(!amount || amount <= 0 || amount > state.balance) return pushNotify("Ошибка", "Недостаточно средств на карте.");
    state.balance -= amount;
    state.casinoBalance += amount;
    pushNotify("Пополнение", `Переведено ${amount} ₽ в кассу.`);
    updateUI(); save();
}

function spinSlots() {
    let bet = parseInt(prompt("Ставка (с баланса казино):"));
    if(!bet || bet <= 0 || bet > state.casinoBalance) return pushNotify("Ошибка", "Нет денег в казино.");
    state.casinoBalance -= bet;
    let res = Math.floor(Math.random() * 100), win = 0, emoji = "";
    if (state.spinsUsed < 5) { emoji = "🔔"; win = bet * 5; state.spinsUsed++; }
    else {
        if (res < 1) { emoji = "7️⃣"; win = bet * 100; }
        else if (res < 3) { emoji = "💎"; win = bet * 50; }
        else if (res < 10) { emoji = "⭐"; win = bet * 25; }
        else if (res < 50) { emoji = "🔔"; win = bet * 5; }
        else { emoji = "🍒"; win = 0; }
    }
    document.getElementById('slot1').innerText = emoji; document.getElementById('slot2').innerText = emoji; document.getElementById('slot3').innerText = emoji;
    if (win > 0) { state.casinoBalance += win; pushNotify("ВЫИГРЫШ", `Слоты: +${win} ₽`); }
    else { pushNotify("ПРОИГРЫШ", "Слоты: ты проиграл."); }
    updateUI(); save();
}

function playCrash() {
    let bet = parseInt(prompt("Ставка на краш:"));
    if(!bet || bet > state.casinoBalance) return pushNotify("Ошибка", "Мало денег.");
    state.casinoBalance -= bet;
    let mult = 1;
    if (state.crashUsed < 3) { mult = (Math.random() * 8) + 2; state.crashUsed++; }
    else { mult = (Math.random() < 0.5) ? 0 : (Math.random() * 100); }
    if (mult > 0) { let win = Math.floor(bet * mult); state.casinoBalance += win; pushNotify("КРАШ", `Х${mult.toFixed(1)}! Выиграл ${win} ₽`); }
    else { pushNotify("КРАШ", "Ты проиграл всё."); }
    updateUI(); save();
}

function playRoulette(color) {
    let bet = parseInt(prompt("Ставка на рулетку:"));
    if(!bet || bet > state.casinoBalance) return pushNotify("Ошибка", "Мало денег.");
    state.casinoBalance -= bet;
    let res = Math.floor(Math.random() * 37), win = 0;
    if (state.rouletteUsed < 2) {
        if (color === 'red') res = 14; else if (color === 'black') res = 15; else res = 0; state.rouletteUsed++;
    }
    let isRed = (res > 0 && res <= 18), isBlack = (res > 18), isGreen = (res === 0);
    if ((color === 'red' && isRed) || (color === 'black' && isBlack) || (color === 'green' && isGreen)) {
        win = bet * (isGreen ? 100 : 3); state.casinoBalance += win; pushNotify("РУЛЕТКА", `Выпало ${res}. Выигрыш: ${win} ₽`);
    } else { pushNotify("РУЛЕТКА", `Выпало ${res}. Ты проиграл.`); }
    updateUI(); save();
}

// ОСТАЛЬНОЕ
function workShift() {
    if(state.jobStatus === "Выходной") return pushNotify("Завод", "Сегодня выходной.");
    state.balance += 2500; state.jobStatus = "Выходной"; updateUI(); save();
    pushNotify("Завод", "+2500 ₽ на карту.");
}
function takeCredit() {
    let amount = parseInt(prompt("Сумма кредита (до 150000):"));
    if (!amount || amount <= 0) return;
    if (amount > 150000 - state.creditDebt) return pushNotify("Банк", "Лимит превышен.");
    state.creditDebt += amount; state.balance += amount;
    pushNotify("Кредит", `Одобрено ${amount} ₽ под 500% годовых.`); updateUI(); save();
}
function payCredit() {
    if (state.creditDebt === 0 && state.creditInterest === 0) return pushNotify("Банк", "Долгов нет.");
    let amount = parseInt(prompt("Сумма для оплаты:"));
    if (!amount || amount <= 0 || amount > state.balance) return pushNotify("Ошибка", "Недостаточно средств.");
    state.balance -= amount;
    if (amount >= state.creditInterest) { let left = amount - state.creditInterest; state.creditInterest = 0; state.creditDebt = Math.max(0, state.creditDebt - left); }
    else { state.creditInterest -= amount; }
    if (state.creditDebt === 0 && state.creditInterest === 0) state.daysNoPay = 0;
    pushNotify("Банк", "Платёж прошёл."); updateUI(); save();
}
function buyHouse() { if (state.balance < 2000000) return pushNotify("Магазин", "Не хватает денег."); state.balance -= 2000000; state.hasHouse = true; pushNotify("Магазин", "Дом куплен!"); updateUI(); save(); }
function buyCar() { if (state.balance < 1500000) return pushNotify("Магазин", "Не хватает денег."); state.balance -= 1500000; state.hasCar = true; pushNotify("Магазин", "Машина куплена!"); updateUI(); save(); }
function buyBusiness() { if (state.balance < 500000) return pushNotify("Бизнес", "Не хватает денег."); state.balance -= 500000; state.hasBusiness = true; pushNotify("Бизнес", "Бизнес куплен!"); updateUI(); save(); }
function buyCrypto() { if (state.balance < 10000) return pushNotify("Крипта", "Мало денег."); state.balance -= 10000; state.crypto += 10000 / state.cryptoPrice; pushNotify("Крипта", "Куплено BTC."); updateUI(); save(); }
function sellCrypto() { if (state.crypto <= 0) return pushNotify("Крипта", "Нет крипты."); state.balance += state.crypto * state.cryptoPrice; state.crypto = 0; pushNotify("Крипта", "Продано."); updateUI(); save(); }
function resetGame() { if(confirm("Точно всё удалить?")) { localStorage.removeItem('lifeSim'); location.reload(); } }

setInterval(() => {
    let now = new Date();
    document.getElementById('clock').innerText = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
}, 1000);

setInterval(() => {
    if (state.creditDebt > 0) {
        let interest = state.creditDebt * (5 / 365);
        state.creditInterest += interest; state.daysNoPay++;
        if (state.daysNoPay >= 30) { pushNotify("📞 Коллекторы", "Ты не платишь 30 дней."); state.trust -= 20; state.daysNoPay = 0; }
        save(); updateUI();
    }
    if (state.hasBusiness) state.balance += 5000;
    if (state.crypto > 0) {
        state.cryptoPrice += (Math.random() - 0.5) * 1000;
        if (state.cryptoPrice < 1000) state.cryptoPrice = 1000;
    }
}, 60000);
