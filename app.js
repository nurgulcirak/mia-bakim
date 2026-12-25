const tasks = document.querySelectorAll('.task input');
const progress = document.getElementById('progress');
const progressFill = document.getElementById('progress-fill');
const miaPhoto = document.getElementById('mia-photo');

const photos = [
'images/mia-profile.jpeg',
    'images/mia-waiting.jpeg',
    'images/mia-cover.jpeg',
    'images/mia-happy.jpeg'
];

function getToday() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

      return `${year}-${month}-${day}`;
}
function saveTasks() {
    const data = {
        date: getToday(),
        mama: document.getElementById('mama').checked,
        su: document.getElementById('su').checked,
        kum: document.getElementById('kum').checked
    };

    localStorage.setItem('miaCare', JSON.stringify(data));
}

function loadTasks() {
    const saved = localStorage.getItem('miaCare');

    tasks.forEach(task => { task.checked = false; });

    if (!saved) return;

    const data = JSON.parse(saved);

     if (data.date === getToday()) {
        tasks.forEach(task => {
            task.checked = data[task.id] === true;
        });
    } else {
        saveTasks();
    }
}


function updateProgress() {
const completed = document.querySelectorAll(
'.task input:checked'
 ).length;

 progress.textContent = `${completed}/3`;
 miaPhoto.src = photos[completed];

 progressFill.style.width = `${completed/ 3 * 100}%`;

 if(completed === 3) {
progress.textContent = 'Mianın mutluluk seviyesi %100. Sizi çok seviyor. ';
 }

}

tasks.forEach(task => {
    task.addEventListener('change', () => { updateProgress();
        saveTasks();
});
});
loadTasks();
updateProgress();

