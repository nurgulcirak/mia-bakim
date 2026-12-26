const tasks = document.querySelectorAll('.task input');
const progress = document.getElementById('progress');
const progressFill = document.getElementById('progress-fill');
const miaPhoto = document.getElementById('mia-photo');
let activeDate = getToday();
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