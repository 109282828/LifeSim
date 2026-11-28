let state = JSON.parse(localStorage.getItem('lifeSim')) || {
    balance: 0, casinoBalance: 0, creditDebt: 0, creditInterest: 0,
    daysNoPay: 0, trust: 83, jobStatus: "Выходной",
    spinsUsed: 0, crashUsed: 0, rouletteUsed: 0,
    wifeNudes: 0, extorted: false
};
if (state.creditDebt === undefined) { state.creditDebt = 0; state.creditInterest = 0; state.daysNoPay = 0; }

function save() { localStorage.setItem('lifeSim', JSON.stringify(state)); }
function updateUI() {
    document.getElementById('main-balance').innerText = Math.floor(state.balance) + ' ₽';
    let totalDebt = state.creditDebt + state.creditInterest;
    let debtEl = document.getElementById('bank-debt');
    if (totalDebt > 0) { debtEl.innerText = `Долг: ${Math.floor(totalDebt)} ₽`; debtEl.style.color = '#ff4444'; }
    else { debtEl.innerText = 'Долгов нет'; debtEl.style.color = '#888'; }
    document.getElementById('casino-balance').innerText = Math.floor(state.casinoBalance) + ' ₽';
    document.getElementById('family-trust').innerText = Math.floor(state.trust) + '%';
    document.getElementById('job-status').innerText = state.jobStatus;
}

function pushNotify(title, body) {
    let cont = document.getElementById('notification-container');
    let el = document.createElement('div');
    el.className = 'push-notification';
    el.innerHTML = `<div class="push-title">${title}</div><div class="push-body">${body}</div>`;
    cont.appendChild(el);
    setTimeout(() => el.remove(), 5000);
}

const thoughts = {
    win: ["Я гений.", "Вот теперь заживем.", "Еще одна и всё.", "Система не выкупила.", "Поднимаю банк."],
    lose: ["Это была разминка.", "Надо было ставить меньше.", "Сейчас отыграюсь.", "Кредит всё покроет.", "Я в минусе, но я в игре."]
};
function updateThought(isWin) {
    let arr = isWin ? thoughts.win : thoughts.lose;
    let text = arr[Math.floor(Math.random() * arr.length)];
    let box = document.getElementById('thoughts-box');
    if(box) box.innerText = `"${text}"`;
}

function openApp(app) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    let el = document.getElementById(app === 'home' ? 'home-screen' : app + '-screen');
    if(el) el.classList.add('active');
}
function goHome() { openApp('home'); }

function workShift() {
    if(state.jobStatus === "Выходной") return pushNotify("Завод", "Сегодня выходной.");
    state.balance += 2500; state.jobStatus = "Выходной"; updateUI(); save();
    pushNotify("Завод", "+2500 ₽ зачислено на карту.");
}

function spinSlots() {
    let bet = parseInt(prompt("Ставка (с баланса казино):"));
    if(!bet || bet <= 0 || bet > state.casinoBalance) return pushNotify("Ошибка", "Нет денег.");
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
    if (win > 0) { state.casinoBalance += win; updateThought(true); pushNotify("ВЫИГРЫШ", `Слоты: +${win} ₽`); }
    else { updateThought(false); pushNotify("ПРОИГРЫШ", "Слоты: ты проиграл."); }
    updateUI(); save();
}

function playCrash() {
    let bet = parseInt(prompt("Ставка на краш:"));
    if(!bet || bet > state.casinoBalance) return pushNotify("Ошибка", "Мало денег.");
    state.casinoBalance -= bet;
    let mult = 1;
    if (state.crashUsed < 3) { mult = (Math.random() * 8) + 2; state.crashUsed++; }
    else { mult = (Math.random() < 0.5) ? 0 : (Math.random() * 100); }
    if (mult > 0) { let win = Math.floor(bet * mult); state.casinoBalance += win; updateThought(true); pushNotify("КРАШ", `Х${mult.toFixed(1)}! Выиграл ${win} ₽`); }
    else { updateThought(false); pushNotify("КРАШ", "Ты проиграл всё."); }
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
        win = bet * (isGreen ? 100 : 3); state.casinoBalance += win; updateThought(true); pushNotify("РУЛЕТКА", `Выпало ${res}. Выигрыш: ${win} ₽`);
    } else { updateThought(false); pushNotify("РУЛЕТКА", `Выпало ${res}. Ты проиграл.`); }
    updateUI(); save();
}

function askFriend(type) {
    let max = type === 'brother' ? 50000 : (type === 'friend' ? 15000 : 90000);
    let chance = type === 'brother' ? 0.8 : 0.5;
    if (Math.random() < chance) {
        let amount = Math.floor(Math.random() * (max - 500) + 500);
        state.balance += amount;
        pushNotify("Деньги заняты", `${type === 'brother' ? 'Брат' : 'Кент'} скинул ${amount} ₽.`);
    } else {
        pushNotify("Отказ", "Тебя послали нахуй.");
    }
    updateUI(); save();
}

function requestNudes() {
    if (state.wifeNudes > 0) return pushNotify("Лена", "Она уже всё скинула.");
    state.wifeNudes = 1; pushNotify("Лена", "Фото 18+ получено. Теперь можно шантажировать."); updateUI(); save();
}
function extortWife() {
    if (state.wifeNudes === 0) return pushNotify("Лена", "Сначала интимка.");
    if (state.extorted) return pushNotify("Лена", "Больше нечего выжимать.");
    state.extorted = true; state.balance += 100000; state.trust -= 50;
    pushNotify("Шантаж", "Лена закинула 100 000 ₽. Доверие -50%."); updateUI(); save();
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

function resetGame() {
    if(confirm("Точно всё удалить?")) {
        localStorage.removeItem('lifeSim');
        location.reload();
    }
}

setInterval(() => {
    if (state.creditDebt > 0) {
        let interest = state.creditDebt * (5 / 365);
        state.creditInterest += interest; state.daysNoPay++;
        if (state.daysNoPay >= 30) {
            pushNotify("📞 Коллекторы", "Ты не платишь 30 дней. Родители в курсе.");
            state.trust = Math.max(0, state.trust - 20); state.daysNoPay = 0;
        }
        save(); updateUI();
    }
}, 60000);
