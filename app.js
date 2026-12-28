const tasks = document.querySelectorAll('.task input');
const progress = document.getElementById('progress');
const progressFill = document.getElementById('progress-fill');
const miaPhoto = document.getElementById('mia-photo');
let activeDate = getToday();

const CAREGIVERS = ['nurgül', 'kerem']

const taskTimes = {
    mama: null,
    su: null,
    kum: null,
};
const photos = [
    'images/mia-profile.jpeg',
    'images/mia-waiting.jpeg',
    'images/mia-cover.jpeg',
    'images/mia-happy.jpeg'
];

function readStorage(key, fallback) {
    try {
        const saved = localStorage.getItem(key);

        return saved ? JSON.parse(saved) : fallback;
    } catch (error) {
        console.warn("Kayıt okunamadı:", key, error);

        return fallback;
    }
}
function getToday() {
    return getDateKey(new Date());
}

function getWeekDates() {
    const today = new Date();
    const monday = new Date(today);

    const offset = (today.getDay() + 6) % 7;
    monday.setDate(today.getDate() - offset);

    const weekDates = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);

        date.setDate(monday.getDate() + i);

        weekDates.push(date);
    }

    return weekDates;
}

function getDateKey(date) {
    const year = date.getFullYear();

    const month = String(date.getMonth() + 1)
        .padStart(2, '0');

    const day = String(date.getDate())
        .padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function getWeeklyData() {
    const history = getHistory();
    const weekDates = getWeekDates();
    return weekDates.map(date => {
        const key = getDateKey(date);
        const record = history[key];

        return {
            date: key,
            dayName: date.toLocaleDateString('tr-TR', { weekday: 'short' }),
            completed: record ? countCompleted(record) : null,
            isToday: key === getToday()
        };
    });
}

function renderWeeklyCalendar() {
    const calendar = document.getElementById('weekly-calendar');
    const weeklyData = getWeeklyData();

    calendar.textContent = '';

    weeklyData.forEach(day => {

        const cell = document.createElement('div');
        cell.className = 'bee-day';

        const label = document.createElement('span');
        label.className = 'bee-label';
        label.textContent = day.dayName;

        const bee = document.createElement('span');
        bee.className = 'pixel-bee';

        if (day.completed === null) {
            bee.classList.add('no-record');
        } else {
            bee.classList.add(`level-${day.completed}`);
        }
        const score = document.createElement('span');
        score.className = 'bee-score';

        score.textContent = day.completed === null
            ? '-'
            : `${day.completed}/3`;

        if (day.isToday) {
            cell.classList.add('today');
        }

        cell.appendChild(label);
        cell.appendChild(bee);
        cell.appendChild(score);

        calendar.appendChild(cell);
    });
}

function getWeeklyStats() {
    const days = getWeeklyData();

    const recordedDays = days.filter(day => day.completed !== null);

    const successfulDays = recordedDays.filter(day =>
        day.completed === 3
    ).length;

    const totalCompleted = recordedDays.reduce(
        (total, day) => total + day.completed, 0
    );

    return {
        recordedDays: recordedDays.length,
        successfulDays,
        totalCompleted
    };
}

function renderWeeklyStats() {
    renderCaregiver();
    renderStreak();
    const summary = document.getElementById('weekly-summary');
    const stats = getWeeklyStats();

    const percentage = Math.round((stats.totalCompleted / 21) * 100
    );
    document.getElementById('weekly-fill').style.width =
        `${(stats.totalCompleted / 21) * 100}%`;

    summary.textContent =
        `${stats.successfulDays}/7 başarılı gün ·
        ${stats.totalCompleted}/21 görev ·
        %${percentage} haftalık hedef`;
}

function getTime() {
    const now = new Date();

    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');

    return `${hours}:${minutes}`;
}

function getHistory() {
    return readStorage('miaHistory', {}) || {};
}

function saveHistory(data) {
    const history = getHistory();

    history[data.date] = data;

    localStorage.setItem('miaHistory', JSON.stringify(history));
}

function getSortedHistory() {
    const history = getHistory();

    return Object.values(history)
        .filter(day =>
            day && typeof day.date === 'string'
        )
        .sort((a, b) =>
            b.date.localeCompare(a.date)
        );
}

function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');

    return date.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        weekday: 'long'
    });
}

function countCompleted(day) {
    const taskIds = ['mama', 'su', 'kum'];

    return taskIds.filter(id => day[id] === true).length;
}
function renderHistory() {
    const historyList = document.getElementById('history-list');
    const history = getSortedHistory();

    historyList.textContent = '';

    history.forEach(day => {
        const entry = document.createElement('div');
        entry.className = 'history-entry';

        const completed = countCompleted(day);

        const heading = document.createElement('div');
        heading.className = 'history-date';
        heading.textContent = `${formatDate(day.date)} · ${completed}/3`;

        const details = document.createElement('div');
        details.className = 'history-details';

        const taskNames = {
            mama: 'Mama',
            su: 'Su',
            kum: 'Kum'
        };

        Object.keys(taskNames).forEach(id => {
            const item = document.createElement('span');

            item.textContent = `${day[id] ? '✓' : '○'} ${taskNames[id]}`;

            item.className = day[id] ? 'done' : 'pending';

            details.appendChild(item);
        });

        const hearts = document.createElement('div');
        hearts.className = 'history-hearts';

        for (let i = 0; i < 3; i++) {
            const heart = document.createElement('span');

            heart.className = i < completed ? 'pixel-heart filled'
                : 'pixel-heart empty';

            hearts.appendChild(heart);
        }
        entry.appendChild(heading);
        entry.appendChild(hearts);
        entry.appendChild(details);
        historyList.appendChild(entry);
    });
}

function saveTasks() {
    const data = {
        date: getToday(),
        mama: document.getElementById('mama').checked,
        su: document.getElementById('su').checked,
        kum: document.getElementById('kum').checked,
        times: taskTimes
    };

    localStorage.setItem('miaCare', JSON.stringify(data));
    saveHistory(data);
}

function loadTasks() {
    const saved = readStorage('miaCare', null);

    tasks.forEach(task => {
        task.checked = false;
        taskTimes[task.id] = null;
    });

    if (!saved) return;

    const data = saved;
    const history = getHistory();

    if (!history[data.date]) {
        saveHistory(data);
    }

    if (data.date === getToday()) {
        tasks.forEach(task => {
            task.checked = data
            [task.id] === true;

            taskTimes[task.id] = task.checked ? (data.times?.[task.id] ?? null)
                : null;
        });
    } else {
        saveTasks();
    }
}

function updateTaskTimes() {
    tasks.forEach(task => {
        const timeElement = document.getElementById(`${task.id}-time`);
        const time = taskTimes[task.id];

        if (task.checked && time) {
            timeElement.textContent = `Tamamlandı: ${time}`;
        } else {
            timeElement.textContent = '';
        }
    });



}

function updateProgress() {
    updateTaskTimes();
    const completed = document.querySelectorAll(
        '.task input:checked'
    ).length;

    progress.textContent = `${completed}/3`;
    miaPhoto.src = photos[completed];

    progressFill.style.width = `${completed / 3 * 100}%`;

    if (completed === 3) {
        progress.textContent = 'Mianın mutluluk seviyesi %100. Sizi çok seviyor. ';
    }

}

tasks.forEach(task => {
    task.addEventListener('change', () => {
        if (activeDate !== getToday()) {
            checkDateChange();
            return;
        }
        if (task.checked) { taskTimes[task.id] = getTime(); } else {
            taskTimes[task.id] = null;
        }
        updateProgress();
        saveTasks();
        renderHistory();
        renderWeeklyCalendar();
        renderWeeklyStats();
    });
});
loadTasks();
updateProgress();
renderHistory();
renderWeeklyCalendar();
renderWeeklyStats();

const noteInput = document.getElementById("note-input");
const addNoteBtn = document.getElementById("add-note");
const notesList = document.getElementById("notes-list");
let notes = readStorage("mia-notes", []);

if (!Array.isArray(notes)) {
    notes = [];
}

function saveNotes() {
    localStorage.setItem("mia-notes", JSON.stringify(notes));
}

function renderNotes() {
    notesList.innerHTML = "";

    notes.forEach(function (note) {
        const li = document.createElement("li");

        const dateElement = document.createElement("small");
        dateElement.classList.add("note-date");
        dateElement.textContent = note.date;

        const textElement = document.createElement("p");
        textElement.classList.add("note-text");
        textElement.textContent = note.text;

        li.appendChild(dateElement);
        li.appendChild(textElement);

        const deleteBtn = document.createElement("button");

        deleteBtn.type = "button";
        deleteBtn.classList.add("delete-note");
        deleteBtn.textContent = "x";
        deleteBtn.setAttribute("aria-label", "notu sil");

        deleteBtn.addEventListener("click", function () {
            notes = notes.filter(function (item) {
                return item.id !== note.id;
            });

            saveNotes();
            renderNotes();
        });

        li.appendChild(deleteBtn);

        notesList.appendChild(li);
    });
}

addNoteBtn.addEventListener("click", function () {
    const noteText = noteInput.value.trim();

    if (noteText === "") {
        return;
    }

    const newNote = {
        id: Date.now(),
        text: noteText,
        date: new Date().toLocaleDateString("tr-TR")
    };
    notes.push(newNote);
    saveNotes();

    renderNotes();

    noteInput.value = "";
});

renderNotes();

function checkDateChange() {
    const today = getToday();

    if (today !== activeDate) {
        activeDate = today;

        loadTasks();
        updateProgress();
        renderHistory();
        renderWeeklyCalendar();
        renderWeeklyStats();
    }
}
setInterval(checkDateChange, 1000);

window.addEventListener("focus", checkDateChange);

function isFullDay(day) {
    return Boolean(day) && countCompleted(day) === 3;
}

function getStreak() {
    const history = getHistory();
    const date = new Date();
    let streak = 0;

    if (!isFullDay(history[getDateKey(date)])) {
        date.setDate(date.getDate()-1);
    }
    while (isFullDay(history[getDateKey(date)])) {
        streak++;
        date.setDate(date.getDate()-1);
    }
    return streak;
}

function renderStreak() {
    const streak = getStreak();

    document.getElementById('streak').textContent = streak > 0
    ? `🔥 ${streak} günlük bakım serisi`
        : 'bugün yeni bir seri başlat';
}

function getShopping() {
    const items = readStorage('mia-shopping', []);

    return Array.isArray(items)
   ? items.filter(item => item && typeof item.text === 'string')
        : [];
}

function saveShopping(items) {
    localStorage.setItem('mia-shopping', JSON.stringify(items));
    renderShopping();
}

function renderShopping() {
    const items = getShopping();
    const missing = items.filter(item => !item.bought).length;

     const rows = items.map(item => {
        const row = document.createElement('li');
        const label = document.createElement('label');
        const input = document.createElement('input');
        const text = document.createElement('span');

        input.type = 'checkbox';
        input.checked = item.bought === true;
        input.addEventListener('change', () => {
            toggleBought(item.id, input.checked);
        });
        input.id = `shopping-${item.id}`;
        text.textContent = item.text;

        label.append(input, text);
        row.appendChild(label);

        return row;
    });

    document.getElementById('shopping-list').replaceChildren(...rows);
    document.getElementById('shopping-status').textContent = missing > 0
        ? `${missing} eksik var`
        : 'mia\'nın her şeyi tamam ♡';
    document.getElementById('clear-bought').hidden = missing === items.length;
}

function toggleBought(id, bought) {
    saveShopping(getShopping().map(item =>
        item.id === id ? { ...item, bought } : item
    ));
    // Liste yeniden çizildi, klavye odağını aynı kutuya geri ver
    document.getElementById(`shopping-${id}`)?.focus();
}

document.getElementById('shopping-form').addEventListener('submit', event => {
event.preventDefault();

    const input = document.getElementById('shopping-input');
    const text = input.value.trim();

    if (text === '') return;

    saveShopping([...getShopping(), { id: Date.now(), text, bought: false }]);
    input.value = '';
});

document.getElementById('clear-bought').addEventListener('click', () => {
    saveShopping(getShopping().filter(item => !item.bought));
    document.getElementById('shopping-input').focus();
});

renderShopping();

document.getElementById('export-data').
addEventListener('click', () => {
    const backup = {
        care: readStorage('miaCare', null),
        history: getHistory(),
        notes: readStorage('mia-notes', [])
    };
const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: 'application/json'
});
 const link = document.createElement('a');

    link.href = URL.createObjectURL(blob);
    link.download = `mia-yedek-${getToday()}.json`;
    link.click();
  
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

function isObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidBackup(data) {
    return isObject(data)
        && (data.care === null || isObject(data.care))
        && isObject(data.history)
        && Array.isArray(data.notes)
        && data.notes.every(note => isObject(note) && typeof note.text === 'string');
}

document.getElementById('import-data').addEventListener('change', async event => {
    const input = event.target;
    const message = document.getElementById('backup-message');
    const file = input.files[0];

    if (!file) return;

    try {
        const data = JSON.parse(await file.text());

        if (!isValidBackup(data)) throw new Error('Geçersiz yedek');
        if (!confirm('Şu anki kayıtların yerine yedek gelecek. Devam edilsin mi?')) return;

        localStorage.setItem('miaCare', JSON.stringify(data.care));
        localStorage.setItem('miaHistory', JSON.stringify(data.history));
        localStorage.setItem('mia-notes', JSON.stringify(data.notes));
        location.reload();
    } catch (error) {
        console.warn('Yedek yüklenemedi:', error);
        message.textContent = 'Yedek yüklenemedi. Dosyayı kontrol et.';
    } finally {
        input.value = '';
    }
});

function getCaregiver(date) {

    const dayNumber = Date.UTC(
        date.getFullYear(), date.getMonth(), date.getDate()
    ) / 86400000

    return CAREGIVERS[dayNumber % CAREGIVERS.length];

}

function renderCaregiver() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    document.getElementById('caregiver-today').textContent = getCaregiver(new Date());
    document.getElementById('caregiver-tomorrow').textContent =
        `yarın: ${getCaregiver(tomorrow)}`;
}

const themeToggle = document.getElementById('theme-toggle');
const systemDark = window.matchMedia('(prefers-color-scheme: dark) ');

function getSavedTheme(){
    try {
        return localStorage.getItem('mia-theme');
    } catch (error) {
        return null;
    }
}

function saveTheme(theme) {
    try {
        localStorage.setItem('mia-theme', theme);
    } catch (error) {
        console.warn('tema kaydedilemedi', error);
    }
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
}

themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    const nextTheme = isDark ? 'light' :  'dark';

    applyTheme(nextTheme);
    saveTheme(nextTheme);
});

applyTheme(getSavedTheme() ?? (systemDark.matches ? 'dark' : 'light'));

