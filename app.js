/* ============================================
   AURA PLANNER — Main Application Logic
   ============================================ */

// ========== DATA STORE ==========
const DEFAULT_DATA = {
    name: '',
    template: '',
    theme: 'pastel-pink',
    layout: 'normal',
    widgets: {},
    todos: [],
    notes: '',
    habits: [],
    exams: [],
    moodboard: [],
    moods: [],
    journal: [],
    priorities: [],
    timetable: {},
    progress: [
      { label: 'Homework', value: 0 },
      { label: 'Study Goals', value: 0 },
      { label: 'Weekly Tasks', value: 0 }
    ],
    quoteIndex: 0,
    onboarded: false
  };
  
  let data = {};
  
  function loadData() {
    try {
      const saved = localStorage.getItem('aura-planner');
      if (saved) {
        data = { ...DEFAULT_DATA, ...JSON.parse(saved) };
      } else {
        data = { ...DEFAULT_DATA };
      }
    } catch {
      data = { ...DEFAULT_DATA };
    }
  }
  
  function saveData() {
    try {
      localStorage.setItem('aura-planner', JSON.stringify(data));
    } catch (e) {
      console.warn('Storage full or unavailable', e);
    }
  }
  
  // ========== QUOTES ==========
  const QUOTES = [
    { text: "She believed she could, so she did.", author: "R.S. Grey" },
    { text: "Dream big, sparkle more, shine bright.", author: "Unknown" },
    { text: "You are enough just as you are.", author: "Meghan Markle" },
    { text: "Stars can't shine without darkness.", author: "D.H. Sidebottom" },
    { text: "Be the energy you want to attract.", author: "Unknown" },
    { text: "Create the life you can't wait to wake up to.", author: "Unknown" },
    { text: "Your only limit is your mind.", author: "Unknown" },
    { text: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
    { text: "Progress, not perfection.", author: "Unknown" },
    { text: "Bloom where you are planted.", author: "Unknown" },
    { text: "Good things take time.", author: "Unknown" },
    { text: "Be gentle with yourself, you're doing the best you can.", author: "Unknown" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Small steps every day lead to big changes.", author: "Unknown" },
    { text: "Collect moments, not things.", author: "Unknown" }
  ];
  
  // ========== TEMPLATE DEFINITIONS ==========
  const TEMPLATES = {
    student: {
      name: 'Student Planner',
      icon: '🎓',
      widgets: ['calendar', 'timetable', 'todo', 'exams', 'progress', 'notes', 'moodboard', 'quote']
    },
    daily: {
      name: 'Daily Planner',
      icon: '🌤',
      widgets: ['todo', 'priorities', 'habits', 'journal', 'quote', 'calendar']
    },
    dream: {
      name: 'Dream Life Planner',
      icon: '🌸',
      widgets: ['moodboard', 'progress', 'habits', 'journal', 'mood', 'quote']
    },
    aesthetic: {
      name: 'Moodboard / Aesthetic',
      icon: '🎨',
      widgets: ['moodboard', 'quote', 'notes']
    }
  };
  
  // All available widget types
  const ALL_WIDGETS = {
    todo: { name: 'To-Do List', emoji: '✅' },
    calendar: { name: 'Calendar', emoji: '📅' },
    notes: { name: 'Notes', emoji: '📝' },
    timetable: { name: 'Timetable', emoji: '🕐' },
    exams: { name: 'Exams', emoji: '📚' },
    moodboard: { name: 'Moodboard', emoji: '🖼' },
    quote: { name: 'Quote', emoji: '💬' },
    habits: { name: 'Habit Tracker', emoji: '⭐' },
    progress: { name: 'Progress', emoji: '📊' },
    journal: { name: 'Journal', emoji: '📖' },
    mood: { name: 'Mood Tracker', emoji: '🌈' },
    priorities: { name: 'Priorities', emoji: '🔥' }
  };
  
  // ========== INIT ==========
  function init() {
    loadData();
    if (!data.onboarded) {
      showOnboarding();
    } else {
      hideOnboarding();
      renderDashboard();
    }
    applyTheme(data.theme);
  }
  
  // ========== ONBOARDING ==========
  let onboardingStep = 0;
  
  function showOnboarding() {
    const el = document.getElementById('onboarding');
    el.classList.remove('hidden');
    document.getElementById('app').style.display = 'none';
    renderOnboardingStep();
  }
  
  function hideOnboarding() {
    const el = document.getElementById('onboarding');
    el.classList.add('hidden');
    document.getElementById('app').style.display = 'block';
  }
  
  function renderOnboardingStep() {
    document.querySelectorAll('.onboarding-step').forEach(s => s.classList.remove('active'));
    const step = document.querySelector(`.onboarding-step[data-step="${onboardingStep}"]`);
    if (step) step.classList.add('active');
  }
  
  function nextOnboarding() {
    if (onboardingStep === 0) {
      onboardingStep = 1;
      renderOnboardingStep();
    } else if (onboardingStep === 1) {
      const nameInput = document.getElementById('onb-name');
      data.name = nameInput.value.trim() || 'Dreamer';
      onboardingStep = 2;
      renderOnboardingStep();
    }
  }
  
  function selectTemplate(tpl) {
    data.template = tpl;
    const t = TEMPLATES[tpl];
    data.widgets = {};
    Object.keys(ALL_WIDGETS).forEach(k => {
      data.widgets[k] = t.widgets.includes(k);
    });
    data.onboarded = true;
  
    // Populate some default data
    if (tpl === 'student') {
      data.todos = [
        { text: 'Read Chapter 5', done: false },
        { text: 'Finish Math Homework', done: false },
        { text: 'Prepare Presentation', done: false }
      ];
      data.exams = [
        { name: 'Math Midterm', date: getRelativeDate(7) },
        { name: 'English Essay Due', date: getRelativeDate(3) }
      ];
      data.timetable = {
        '08:00': 'Mathematics',
        '09:00': 'English',
        '10:00': 'Physics',
        '11:00': 'History',
        '13:00': 'Art',
        '14:00': 'Biology'
      };
    } else if (tpl === 'daily') {
      data.todos = [
        { text: 'Morning workout', done: false },
        { text: 'Review daily goals', done: false },
        { text: 'Read 20 pages', done: false }
      ];
      data.priorities = [
        { text: 'Finish project deadline', level: 'high' },
        { text: 'Call dentist', level: 'medium' },
        { text: 'Organize desk', level: 'low' }
      ];
      data.habits = [
        { name: 'Water 💧', days: [false,false,false,false,false,false,false] },
        { name: 'Exercise 🏃', days: [false,false,false,false,false,false,false] },
        { name: 'Read 📖', days: [false,false,false,false,false,false,false] }
      ];
    } else if (tpl === 'dream') {
      data.habits = [
        { name: 'Meditate 🧘', days: [false,false,false,false,false,false,false] },
        { name: 'Gratitude 🙏', days: [false,false,false,false,false,false,false] },
        { name: 'Skincare ✨', days: [false,false,false,false,false,false,false] },
        { name: 'Journal 📖', days: [false,false,false,false,false,false,false] }
      ];
      data.progress = [
        { label: 'Fitness Goals', value: 25 },
        { label: 'Self-Care Streak', value: 50 },
        { label: 'Reading List', value: 10 }
      ];
    }
  
    saveData();
    hideOnboarding();
    renderDashboard();
  }
  
  function getRelativeDate(daysFromNow) {
    const d = new Date();
    d.setDate(d.getDate() + daysFromNow);
    return d.toISOString().split('T')[0];
  }
  
  // ========== THEME ==========
  function applyTheme(theme) {
    const themeMap = {
      'pastel-pink': '',
      'lavender': 'lavender',
      'beige': 'beige',
      'soft-blue': 'soft-blue'
    };
    document.documentElement.removeAttribute('data-theme');
    if (themeMap[theme]) {
      document.documentElement.setAttribute('data-theme', themeMap[theme]);
    }
    data.theme = theme;
    saveData();
  
    // Update active dots
    document.querySelectorAll('.theme-dot').forEach(d => {
      d.classList.toggle('active', d.dataset.theme === theme);
    });
  }
  
  // ========== LAYOUT ==========
  function applyLayout(layout) {
    data.layout = layout;
    saveData();
    const grid = document.getElementById('widget-grid');
    if (!grid) return;
    grid.classList.remove('layout-compact', 'layout-spacious', 'layout-centered');
    if (layout === 'compact') grid.classList.add('layout-compact');
    else if (layout === 'spacious') grid.classList.add('layout-spacious');
    else if (layout === 'centered') grid.classList.add('layout-centered');
  
    document.querySelectorAll('.layout-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.layout === layout);
    });
  }
  
  // ========== DASHBOARD ==========
  function renderDashboard() {
    const greetEl = document.getElementById('greeting-name');
    const dateEl = document.getElementById('greeting-date');
    if (greetEl) greetEl.textContent = data.name || 'Dreamer';
    if (dateEl) dateEl.textContent = formatDate(new Date());
  
    renderWidgets();
    applyLayout(data.layout);
  }
  
  function formatDate(d) {
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return d.toLocaleDateString('en-US', opts);
  }
  
  // ========== WIDGET RENDERING ==========
  function renderWidgets() {
    const grid = document.getElementById('widget-grid');
    if (!grid) return;
    grid.innerHTML = '';
  
    const activeWidgets = Object.entries(data.widgets).filter(([, v]) => v).map(([k]) => k);
  
    if (activeWidgets.length === 0) {
      grid.innerHTML = `<div class="empty-state"><div class="empty-icon">✨</div><p>No widgets yet. Tap + to add some!</p></div>`;
      return;
    }
  
    activeWidgets.forEach(type => {
      const w = createWidget(type);
      if (w) grid.appendChild(w);
    });
  }
  
  function createWidget(type) {
    const info = ALL_WIDGETS[type];
    if (!info) return null;
  
    const div = document.createElement('div');
    div.className = 'widget';
    div.dataset.type = type;
    div.id = `widget-${type}`;
  
    const header = `
      <div class="widget-header">
        <h3><span class="widget-emoji">${info.emoji}</span> ${info.name}</h3>
        <div class="widget-actions">
          <button onclick="toggleWidgetMinimize('${type}')" title="Minimize">−</button>
          <button onclick="hideWidget('${type}')" title="Hide">✕</button>
        </div>
      </div>
    `;
  
    let body = '';
    switch (type) {
      case 'todo': body = renderTodoBody(); break;
      case 'calendar': body = renderCalendarBody(); break;
      case 'notes': body = renderNotesBody(); break;
      case 'timetable': body = renderTimetableBody(); break;
      case 'exams': body = renderExamsBody(); break;
      case 'moodboard': body = renderMoodboardBody(); break;
      case 'quote': body = renderQuoteBody(); break;
      case 'habits': body = renderHabitsBody(); break;
      case 'progress': body = renderProgressBody(); break;
      case 'journal': body = renderJournalBody(); break;
      case 'mood': body = renderMoodBody(); break;
      case 'priorities': body = renderPrioritiesBody(); break;
    }
  
    div.innerHTML = header + `<div class="widget-body" id="body-${type}">${body}</div>`;
    return div;
  }
  
  function toggleWidgetMinimize(type) {
    const body = document.getElementById(`body-${type}`);
    if (body) {
      body.style.display = body.style.display === 'none' ? '' : 'none';
    }
  }
  
  function hideWidget(type) {
    data.widgets[type] = false;
    saveData();
    renderWidgets();
    updateSettingsToggles();
  }
  
  // ========== TODO ==========
  function renderTodoBody() {
    let items = data.todos.map((t, i) => `
      <li class="todo-item ${t.done ? 'done' : ''}">
        <input type="checkbox" ${t.done ? 'checked' : ''} onchange="toggleTodo(${i})">
        <span>${escHtml(t.text)}</span>
        <button class="delete-todo" onclick="deleteTodo(${i})">✕</button>
      </li>
    `).join('');
  
    return `
      <div class="todo-input-row">
        <input type="text" id="todo-input" placeholder="Add a task..." onkeydown="if(event.key==='Enter')addTodo()">
        <button onclick="addTodo()">+</button>
      </div>
      <ul class="todo-list">${items}</ul>
    `;
  }
  
  function addTodo() {
    const inp = document.getElementById('todo-input');
    if (!inp || !inp.value.trim()) return;
    data.todos.push({ text: inp.value.trim(), done: false });
    saveData();
    refreshWidget('todo');
  }
  
  function toggleTodo(i) {
    if (data.todos[i]) {
      data.todos[i].done = !data.todos[i].done;
      saveData();
      refreshWidget('todo');
    }
  }
  
  function deleteTodo(i) {
    data.todos.splice(i, 1);
    saveData();
    refreshWidget('todo');
  }
  
  // ========== CALENDAR ==========
  let calMonth, calYear;
  function renderCalendarBody() {
    const now = new Date();
    calMonth = calMonth ?? now.getMonth();
    calYear = calYear ?? now.getFullYear();
  
    const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const dayNames = ['Mo','Tu','We','Th','Fr','Sa','Su'];
  
    let firstDay = new Date(calYear, calMonth, 1).getDay();
    firstDay = firstDay === 0 ? 6 : firstDay - 1;
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const today = now.getDate();
    const isCurrentMonth = now.getMonth() === calMonth && now.getFullYear() === calYear;
  
    let days = dayNames.map(d => `<div class="day-name">${d}</div>`).join('');
    for (let i = 0; i < firstDay; i++) days += `<div class="day empty"></div>`;
    for (let d = 1; d <= daysInMonth; d++) {
      const cls = (isCurrentMonth && d === today) ? 'day today' : 'day';
      days += `<div class="${cls}">${d}</div>`;
    }
  
    return `
      <div class="mini-calendar">
        <div class="cal-header">
          <button onclick="changeMonth(-1)">‹</button>
          <span>${monthNames[calMonth]} ${calYear}</span>
          <button onclick="changeMonth(1)">›</button>
        </div>
        <div class="cal-grid">${days}</div>
      </div>
    `;
  }
  
  function changeMonth(dir) {
    calMonth += dir;
    if (calMonth > 11) { calMonth = 0; calYear++; }
    if (calMonth < 0) { calMonth = 11; calYear--; }
    refreshWidget('calendar');
  }
  
  // ========== NOTES ==========
  function renderNotesBody() {
    return `<textarea class="notes-area" placeholder="Write your notes here..." oninput="saveNotes(this.value)">${escHtml(data.notes)}</textarea>`;
  }
  
  function saveNotes(val) {
    data.notes = val;
    saveData();
  }
  
  // ========== TIMETABLE ==========
  function renderTimetableBody() {
    const times = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00'];
    let rows = times.map(t => `
      <div class="tt-row">
        <div class="tt-time">${t}</div>
        <input class="tt-subject" type="text" placeholder="—" value="${escHtml(data.timetable[t] || '')}" onchange="saveTimetable('${t}', this.value)">
      </div>
    `).join('');
    return `<div class="timetable">${rows}</div>`;
  }
  
  function saveTimetable(time, val) {
    data.timetable[time] = val;
    saveData();
  }
  
  // ========== EXAMS ==========
  function renderExamsBody() {
    let items = data.exams.map((e, i) => `
      <div class="exam-item">
        <span class="exam-date">${e.date}</span>
        <span class="exam-name">${escHtml(e.name)}</span>
        <button class="delete-exam" onclick="deleteExam(${i})">✕</button>
      </div>
    `).join('');
  
    return `
      <div class="exam-list">${items || '<div style="color:var(--text3);font-size:0.8rem;text-align:center;padding:0.5rem">No exams yet</div>'}</div>
      <div class="exam-add">
        <input type="text" id="exam-name-input" placeholder="Exam name...">
        <input type="date" id="exam-date-input">
        <button onclick="addExam()">+</button>
      </div>
    `;
  }
  
  function addExam() {
    const nameInp = document.getElementById('exam-name-input');
    const dateInp = document.getElementById('exam-date-input');
    if (!nameInp || !nameInp.value.trim()) return;
    data.exams.push({ name: nameInp.value.trim(), date: dateInp.value || 'TBD' });
    data.exams.sort((a, b) => a.date.localeCompare(b.date));
    saveData();
    refreshWidget('exams');
  }
  
  function deleteExam(i) {
    data.exams.splice(i, 1);
    saveData();
    refreshWidget('exams');
  }
  
  // ========== MOODBOARD ==========
  function renderMoodboardBody() {
    let imgs = data.moodboard.map((src, i) => `
      <div class="moodboard-item">
        <img src="${src}" alt="mood ${i}">
        <button class="remove-img" onclick="removeMoodImg(${i})">✕</button>
      </div>
    `).join('');
  
    return `
      <div class="moodboard-grid">${imgs}</div>
      <div class="moodboard-upload">
        <label>📷 Add Image<input type="file" accept="image/*" multiple onchange="uploadMoodboard(event)"></label>
      </div>
    `;
  }
  
  function uploadMoodboard(e) {
    const files = e.target.files;
    if (!files.length) return;
    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = function(ev) {
        // Compress image
        const img = new Image();
        img.onload = function() {
          const canvas = document.createElement('canvas');
          const maxW = 400;
          let w = img.width, h = img.height;
          if (w > maxW) { h = h * maxW / w; w = maxW; }
          canvas.width = w;
          canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
          data.moodboard.push(dataUrl);
          saveData();
          refreshWidget('moodboard');
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }
  
  function removeMoodImg(i) {
    data.moodboard.splice(i, 1);
    saveData();
    refreshWidget('moodboard');
  }
  
  // ========== QUOTE ==========
  function renderQuoteBody() {
    const q = QUOTES[data.quoteIndex % QUOTES.length];
    return `
      <div class="quote-text">"${escHtml(q.text)}"</div>
      <div class="quote-author">— ${escHtml(q.author)}</div>
      <div class="quote-refresh"><button onclick="newQuote()">✨ New Quote</button></div>
    `;
  }
  
  function newQuote() {
    data.quoteIndex = (data.quoteIndex + 1) % QUOTES.length;
    saveData();
    refreshWidget('quote');
  }
  
  // ========== HABITS ==========
  function renderHabitsBody() {
    const dayLabels = ['M','T','W','T','F','S','S'];
    let rows = data.habits.map((h, hi) => {
      let days = h.days.map((d, di) => `
        <div class="habit-day ${d ? 'checked' : ''}" onclick="toggleHabit(${hi},${di})"></div>
      `).join('');
      return `
        <div class="habit-row">
          <span class="habit-name">${escHtml(h.name)}</span>
          <div class="habit-days">${days}</div>
          <button class="delete-todo" onclick="deleteHabit(${hi})" style="font-size:0.75rem;background:none;border:none;color:var(--text3);cursor:pointer;">✕</button>
        </div>
      `;
    }).join('');
  
    // Day labels row
    let labelsRow = `<div class="habit-row" style="background:transparent;padding:0 0.5rem">
      <span class="habit-name" style="font-size:0.7rem;color:var(--text3)">Habit</span>
      <div class="habit-days">${dayLabels.map(d => `<div style="width:22px;text-align:center;font-size:0.65rem;color:var(--text3);font-weight:600">${d}</div>`).join('')}</div>
      <div style="width:22px"></div>
    </div>`;
  
    return `
      <div class="habit-list">${labelsRow}${rows}</div>
      <div class="habit-add">
        <input type="text" id="habit-input" placeholder="New habit..." onkeydown="if(event.key==='Enter')addHabit()">
        <button onclick="addHabit()">+</button>
      </div>
    `;
  }
  
  function toggleHabit(hi, di) {
    if (data.habits[hi]) {
      data.habits[hi].days[di] = !data.habits[hi].days[di];
      saveData();
      refreshWidget('habits');
    }
  }
  
  function addHabit() {
    const inp = document.getElementById('habit-input');
    if (!inp || !inp.value.trim()) return;
    data.habits.push({ name: inp.value.trim(), days: [false,false,false,false,false,false,false] });
    saveData();
    refreshWidget('habits');
  }
  
  function deleteHabit(i) {
    data.habits.splice(i, 1);
    saveData();
    refreshWidget('habits');
  }
  
  // ========== PROGRESS ==========
  function renderProgressBody() {
    let items = data.progress.map((p, i) => `
      <div class="progress-item">
        <div class="progress-label">
          <span>${escHtml(p.label)}</span>
          <span>${p.value}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width:${p.value}%"></div>
        </div>
        <input type="range" min="0" max="100" value="${p.value}" 
          style="width:100%;accent-color:var(--accent);height:6px;margin-top:2px"
          oninput="updateProgress(${i}, this.value)">
      </div>
    `).join('');
  
    return `<div class="progress-items">${items}</div>`;
  }
  
  function updateProgress(i, val) {
    if (data.progress[i]) {
      data.progress[i].value = parseInt(val);
      saveData();
      // Update display without full re-render
      const widget = document.getElementById('body-progress');
      if (widget) {
        const fills = widget.querySelectorAll('.progress-fill');
        const labels = widget.querySelectorAll('.progress-label span:last-child');
        if (fills[i]) fills[i].style.width = val + '%';
        if (labels[i]) labels[i].textContent = val + '%';
      }
    }
  }
  
  // ========== JOURNAL ==========
  function renderJournalBody() {
    let entries = data.journal.map((j, i) => `
      <div class="journal-entry">
        <div class="j-date">${j.date}</div>
        <div>${escHtml(j.text)}</div>
        <button class="j-delete" onclick="deleteJournal(${i})">✕</button>
      </div>
    `).join('');
  
    return `
      <div class="journal-entries">${entries || '<div style="color:var(--text3);font-size:0.8rem;text-align:center;padding:0.5rem">Write your first entry...</div>'}</div>
      <div class="todo-input-row">
        <input type="text" id="journal-input" placeholder="What's on your mind...">
        <button onclick="addJournal()">+</button>
      </div>
    `;
  }
  
  function addJournal() {
    const inp = document.getElementById('journal-input');
    if (!inp || !inp.value.trim()) return;
    const now = new Date();
    data.journal.unshift({ 
      text: inp.value.trim(), 
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    });
    saveData();
    refreshWidget('journal');
  }
  
  function deleteJournal(i) {
    data.journal.splice(i, 1);
    saveData();
    refreshWidget('journal');
  }
  
  // ========== MOOD TRACKER ==========
  function renderMoodBody() {
    const moods = ['😊','😐','😔','😡','🥰','😴','🤩'];
    let btns = moods.map(m => `<button class="mood-btn" onclick="logMood('${m}')">${m}</button>`).join('');
  
    let log = data.moods.slice(0, 10).map(m => `
      <div class="mood-entry">
        <span>${m.emoji}</span>
        <span>${m.date}</span>
      </div>
    `).join('');
  
    return `
      <div class="mood-selector">${btns}</div>
      <div class="mood-log">${log}</div>
    `;
  }
  
  function logMood(emoji) {
    const now = new Date();
    data.moods.unshift({
      emoji,
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    });
    if (data.moods.length > 50) data.moods = data.moods.slice(0, 50);
    saveData();
    refreshWidget('mood');
  }
  
  // ========== PRIORITIES ==========
  function renderPrioritiesBody() {
    let items = data.priorities.map((p, i) => `
      <div class="priority-item">
        <div class="priority-badge ${p.level}"></div>
        <span>${escHtml(p.text)}</span>
        <button class="delete-priority" onclick="deletePriority(${i})">✕</button>
      </div>
    `).join('');
  
    return `
      <div class="priority-list">${items || '<div style="color:var(--text3);font-size:0.8rem;text-align:center;padding:0.5rem">No priorities set</div>'}</div>
      <div class="priority-add">
        <input type="text" id="priority-input" placeholder="Priority..." onkeydown="if(event.key==='Enter')addPriority()">
        <select id="priority-level">
          <option value="high">🔴 High</option>
          <option value="medium">🟡 Med</option>
          <option value="low">🟢 Low</option>
        </select>
        <button onclick="addPriority()">+</button>
      </div>
    `;
  }
  
  function addPriority() {
    const inp = document.getElementById('priority-input');
    const sel = document.getElementById('priority-level');
    if (!inp || !inp.value.trim()) return;
    data.priorities.push({ text: inp.value.trim(), level: sel.value });
    saveData();
    refreshWidget('priorities');
  }
  
  function deletePriority(i) {
    data.priorities.splice(i, 1);
    saveData();
    refreshWidget('priorities');
  }
  
  // ========== REFRESH WIDGET ==========
  function refreshWidget(type) {
    const body = document.getElementById(`body-${type}`);
    if (!body) return;
    let html = '';
    switch (type) {
      case 'todo': html = renderTodoBody(); break;
      case 'calendar': html = renderCalendarBody(); break;
      case 'notes': html = renderNotesBody(); break;
      case 'timetable': html = renderTimetableBody(); break;
      case 'exams': html = renderExamsBody(); break;
      case 'moodboard': html = renderMoodboardBody(); break;
      case 'quote': html = renderQuoteBody(); break;
      case 'habits': html = renderHabitsBody(); break;
      case 'progress': html = renderProgressBody(); break;
      case 'journal': html = renderJournalBody(); break;
      case 'mood': html = renderMoodBody(); break;
      case 'priorities': html = renderPrioritiesBody(); break;
    }
    body.innerHTML = html;
  }
  
  // ========== SETTINGS ==========
  function openSettings() {
    document.getElementById('settings-overlay').classList.add('open');
    document.getElementById('settings-panel').classList.add('open');
    updateSettingsToggles();
    const nameInp = document.getElementById('settings-name');
    if (nameInp) nameInp.value = data.name;
  }
  
  function closeSettings() {
    document.getElementById('settings-overlay').classList.remove('open');
    document.getElementById('settings-panel').classList.remove('open');
  }
  
  function updateSettingsToggles() {
    document.querySelectorAll('.widget-toggle input[type="checkbox"]').forEach(cb => {
      const type = cb.dataset.widget;
      if (type && data.widgets[type] !== undefined) {
        cb.checked = data.widgets[type];
      }
    });
  }
  
  function toggleWidget(type, checked) {
    data.widgets[type] = checked;
    saveData();
    renderWidgets();
    applyLayout(data.layout);
  }
  
  function saveName() {
    const inp = document.getElementById('settings-name');
    if (inp) {
      data.name = inp.value.trim() || 'Dreamer';
      saveData();
      renderDashboard();
    }
  }
  
  function resetApp() {
    if (confirm('Are you sure you want to reset everything? This cannot be undone.')) {
      localStorage.removeItem('aura-planner');
      location.reload();
    }
  }
  
  // ========== ADD WIDGET MODAL ==========
  function openAddWidget() {
    const overlay = document.getElementById('modal-overlay');
    const list = document.getElementById('add-widget-list');
    
    let items = Object.entries(ALL_WIDGETS).map(([key, w]) => {
      const active = data.widgets[key];
      return `
        <div class="add-widget-item" onclick="toggleWidgetFromModal('${key}', this)">
          <span>${w.emoji} ${w.name}</span>
          <span class="aw-status">${active ? '✓ Active' : '+ Add'}</span>
        </div>
      `;
    }).join('');
  
    list.innerHTML = items;
    overlay.classList.add('open');
  }
  
  function closeModal() {
    document.getElementById('modal-overlay').classList.remove('open');
  }
  
  function toggleWidgetFromModal(key, el) {
    data.widgets[key] = !data.widgets[key];
    saveData();
    renderWidgets();
    applyLayout(data.layout);
    updateSettingsToggles();
    
    const status = el.querySelector('.aw-status');
    if (status) status.textContent = data.widgets[key] ? '✓ Active' : '+ Add';
  }
  
  // ========== UTILS ==========
  function escHtml(str) {
    if (!str) return '';
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(str).replace(/[&<>"']/g, c => map[c]);
  }
  
  // ========== SERVICE WORKER ==========
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    });
  }
  
  // ========== START ==========
  document.addEventListener('DOMContentLoaded', init);
  