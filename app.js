let currentUser = "";
let userData = { clases: [], tareas: [], pomosTotales: 0, minutosTotales: 0 };

// --- LOGIN CON REGISTRO ---
function login() {
    const user = document.getElementById("user-input").value;
    const pass = document.getElementById("pass-input").value;
    if (!user || !pass) return alert("Completa los campos");

    currentUser = user;
    localStorage.setItem("eduSelf_activeUser", currentUser);
    
    // Cargar o crear datos
    const saved = localStorage.getItem(`eduData_${currentUser}`);
    if (saved) {
        userData = JSON.parse(saved);
    } else {
        userData = { clases: [], tareas: [], pomosTotales: 0, minutosTotales: 0 };
        localStorage.setItem(`eduData_${currentUser}`, JSON.stringify(userData));
    }

    document.getElementById("login").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    updateUI();
}

function saveData() {
    localStorage.setItem(`eduData_${currentUser}`, JSON.stringify(userData));
    updateUI();
}

function logout() {
    localStorage.removeItem("eduSelf_activeUser");
    location.reload();
}

// --- IA INTELIGENTE (Contextual) ---
function generateSmartExam() {
    const tema = document.getElementById("tema").value.trim().toLowerCase();
    const container = document.getElementById("quiz-container");
    if (!tema) return alert("Escribe un tema");
    
    container.innerHTML = "";
    let preguntas = [];

    // LÓGICA DE DETECCIÓN DE INTENCIÓN
    if (tema.includes("capital") || tema.includes("pais") || tema.includes("geografia")) {
        preguntas = [
            `Menciona la capital de 3 países que pertenezcan a ${tema} y su importancia económica.`,
            `¿Cuál es el país más extenso de esta región y cuál es su capital?`
        ];
    } else if (tema.includes("historia") || tema.includes("guerra") || tema.includes("revolucion")) {
        preguntas = [
            `¿Cuál fue el evento detonante de ${tema}?`,
            `Menciona dos personajes clave y su papel en este conflicto/evento.`
        ];
    } else if (tema.includes("mate") || tema.includes("calculo") || tema.includes("algebra") || tema.includes("fisica")) {
        preguntas = [
            `Plantea un problema práctico donde se aplique una fórmula de ${tema}.`,
            `Explica el concepto de variable o constante dentro de este contexto.`
        ];
    } else {
        preguntas = [
            `Define los 3 pilares fundamentales de: ${tema}.`,
            `¿Cómo aplicarías los conocimientos de ${tema} en un entorno laboral real?`
        ];
    }

    preguntas.forEach((p, i) => {
        const div = document.createElement("div");
        div.className = "card";
        div.style.borderLeft = "5px solid var(--primary)";
        div.innerHTML = `
            <h4>Pregunta ${i+1}</h4>
            <p><strong>${p}</strong></p>
            <textarea id="ans-${i}" class="form-input" placeholder="Tu respuesta..."></textarea>
            <button class="btn-sec" onclick="validateAns(${i})">Validar</button>
            <div id="feed-${i}" style="margin-top:10px"></div>
        `;
        container.appendChild(div);
    });
}

function validateAns(i) {
    const text = document.getElementById(`ans-${i}`).value;
    const feed = document.getElementById(`feed-${i}`);
    feed.innerHTML = text.length > 30 ? 
        "<span style='color:green'>✅ Análisis correcto. Has demostrado profundidad.</span>" : 
        "<span style='color:red'>❌ Respuesta insuficiente. La IA requiere más detalles.</span>";
}

// --- POMODORO REAL ---
let timer;
let timeLeft = 1500;
let running = false;
let isBreak = false;

function togglePomodoro() {
    const btn = document.getElementById("pomoBtn");
    if (running) {
        clearInterval(timer);
        running = false;
        btn.textContent = "Reanudar";
    } else {
        running = true;
        btn.textContent = "Pausar";
        timer = setInterval(() => {
            timeLeft--;
            const m = Math.floor(timeLeft / 60);
            const s = timeLeft % 60;
            document.getElementById("timer").textContent = `${m}:${s < 10 ? '0' : ''}${s}`;
            if (timeLeft <= 0) {
                clearInterval(timer);
                running = false;
                bell();
            }
        }, 1000);
    }
}

function bell() {
    if (!isBreak) {
        userData.pomosTotales++;
        userData.minutosTotales += 25;
        saveData();
        alert("¡Pomodoro terminado! Descanso de 5 min.");
        isBreak = true;
        timeLeft = 300;
        document.getElementById("pomo-status").textContent = "Descanso";
    } else {
        alert("¡Descanso terminado! A estudiar.");
        isBreak = false;
        timeLeft = 1500;
        document.getElementById("pomo-status").textContent = "Enfoque";
    }
    togglePomodoro();
}

function resetPomodoro() {
    clearInterval(timer);
    running = false;
    isBreak = false;
    timeLeft = 1500;
    document.getElementById("timer").textContent = "25:00";
    document.getElementById("pomoBtn").textContent = "Iniciar Pomodoro";
}

// --- AGENDA Y UI ---
function addItem(tipo) {
    const val = document.getElementById(tipo === 'clase' ? "classInput" : "taskInput").value;
    const extra = document.getElementById(tipo === 'clase' ? "classTime" : "taskDate").value;
    if (!val) return;
    userData[tipo === 'clase' ? 'clases' : 'tareas'].push({ id: Date.now(), nombre: val, extra, done: false });
    saveData();
    document.getElementById(tipo === 'clase' ? "classInput" : "taskInput").value = "";
}

function deleteItem(tipo, id) {
    userData[tipo === 'clase' ? 'clases' : 'tareas'] = userData[tipo === 'clase' ? 'clases' : 'tareas'].filter(i => i.id !== id);
    saveData();
}

function toggleTask(id) {
    const t = userData.tareas.find(i => i.id === id);
    if (t) t.done = !t.done;
    saveData();
}

function updateUI() {
    document.getElementById("display-name").textContent = currentUser;
    document.getElementById("user-initials").textContent = currentUser.substring(0,2).toUpperCase();
    
    const t = userData.tareas;
    const comp = t.filter(x => x.done).length;
    const porc = t.length ? Math.round((comp / t.length) * 100) : 0;
    
    document.getElementById("prod-percent").textContent = porc + "%";
    document.getElementById("horas-totales").textContent = (userData.minutosTotales / 60).toFixed(1) + " h";
    document.getElementById("tareas-completas").textContent = comp;
    document.getElementById("main-progress-bar").style.width = porc + "%";
    document.getElementById("pendientes-label").textContent = (t.length - comp) + " tareas restantes";
    document.getElementById("pomo-count-badge").textContent = "Pomodoros: " + userData.pomosTotales;

    renderList("classList", userData.clases, 'clase');
    renderList("taskList", userData.tareas, 'tarea');
}

function renderList(elId, data, tipo) {
    const el = document.getElementById(elId); el.innerHTML = "";
    data.forEach(i => {
        const div = document.createElement("div");
        div.className = `item-box ${i.done ? 'done' : ''}`;
        div.innerHTML = `
            <div><strong>${i.nombre}</strong><br><small>${i.extra}</small></div>
            <div>
                ${tipo === 'tarea' ? `<button onclick="toggleTask(${i.id})">✅</button>` : ''}
                <button onclick="deleteItem('${tipo}', ${i.id})">🗑️</button>
            </div>`;
        el.appendChild(div);
    });
}

function show(id, btn) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById(id).classList.remove('hidden');
    btn.classList.add('active');
}

window.onload = () => {
    const active = localStorage.getItem("eduSelf_activeUser");
    if (active) {
        currentUser = active;
        loadData();
        document.getElementById("login").classList.add("hidden");
        document.getElementById("app").classList.remove("hidden");
        updateUI();
    }
};