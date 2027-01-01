const QUESTIONS = [
  {
    cat: 'kerala',
    q: 'Which district in Kerala is famous for Theyyam?',
    options: ['Kannur', 'Idukki', 'Alappuzha', 'Kollam'],
    answer: 0,
  },
  {
    cat: 'kerala',
    q: 'Periyar National Park is mainly in which district?',
    options: ['Wayanad', 'Idukki', 'Palakkad', 'Thrissur'],
    answer: 1,
  },
  {
    cat: 'kerala',
    q: 'Which port city in Kerala is known as the Queen of the Arabian Sea?',
    options: ['Kozhikode', 'Kannur', 'Kochi', ' Kollam'],
    answer: 2,
  },
  {
    cat: 'kerala',
    q: 'Silent Valley National Park is located in which district?',
    options: ['Kasargod', 'Ernakulam', 'Pathanamthitta', 'Palakkad'],
    answer: 3,
  },
  {
    cat: 'tech',
    q: 'Which tag is used for the largest heading in HTML?',
    options: ['<h1>', '<h6>', '<head>', '<title>'],
    answer: 0,
  },
  {
    cat: 'tech',
    q: 'In Git, what command saves your staged changes to history?',
    options: ['git stash', 'git commit', 'git fetch', 'git rebase'],
    answer: 1,
  },
  {
    cat: 'tech',
    q: 'Which HTTP status code means Not Found?',
    options: ['200', '301', '404', '500'],
    answer: 2,
  },
  {
    cat: 'tech',
    q: 'What does localStorage keep data across?',
    options: ['One tab only', 'Server requests', 'Incognito sessions', 'Page reloads and restarts'],
    answer: 3,
  },
];

const STORAGE_KEY = 'pop_quiz_best_v1';

const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const endScreen = document.getElementById('end-screen');
const categorySelect = document.getElementById('category-select');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const nextBtn = document.getElementById('next-btn');

const progressEl = document.getElementById('progress');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const bestScoreEl = document.getElementById('best-score');
const questionEl = document.getElementById('question-text');
const choicesEl = document.getElementById('choices');
const feedbackEl = document.getElementById('feedback');
const finalSummaryEl = document.getElementById('final-summary');

let deck = [];
let idx = 0;
let score = 0;
let timeLeft = 15;
let timerId = null;
let answered = false;

function loadBest() {
  const saved = Number(localStorage.getItem(STORAGE_KEY) || 0);
  bestScoreEl.textContent = Number.isFinite(saved) ? saved : 0;
  return saved;
}

function saveBest(newScore) {
  const prev = loadBest();
  if (newScore > prev) {
    localStorage.setItem(STORAGE_KEY, String(newScore));
    bestScoreEl.textContent = String(newScore);
  }
}

function startQuiz() {
  const cat = categorySelect.value;
  deck = cat === 'all' ? [...QUESTIONS] : QUESTIONS.filter((item) => item.cat === cat);
  idx = 0;
  score = 0;

  startScreen.classList.add('hidden');
  endScreen.classList.add('hidden');
  quizScreen.classList.remove('hidden');

  showQuestion();
}

function showQuestion() {
  answered = false;
  feedbackEl.textContent = '';
  nextBtn.classList.add('hidden');

  const item = deck[idx];
  progressEl.textContent = `${idx + 1} / ${deck.length}`;
  scoreEl.textContent = `Score: ${score}`;
  questionEl.textContent = item.q;
  choicesEl.innerHTML = '';

  item.options.forEach((label, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice';
    btn.textContent = label.trim();
    btn.addEventListener('click', () => handlePick(i, btn));
    choicesEl.appendChild(btn);
  });

  startTimer();
}

function startTimer() {
  clearInterval(timerId);
  timeLeft = 15;
  timerEl.textContent = `${timeLeft}s`;

  timerId = setInterval(() => {
    timeLeft -= 1;
    timerEl.textContent = `${timeLeft}s`;
    if (timeLeft <= 0) {
      clearInterval(timerId);
      handleTimeout();
    }
  }, 1000);
}

function handleTimeout() {
  if (answered) return;
  answered = true;

  const item = deck[idx];
  const buttons = [...choicesEl.querySelectorAll('button')];
  buttons.forEach((b) => (b.disabled = true));
  buttons[item.answer].classList.add('right');
  feedbackEl.textContent = "Time's up.";
  nextBtn.classList.remove('hidden');
}

function handlePick(picked, btn) {
  if (answered) return;
  answered = true;
  clearInterval(timerId);

  const item = deck[idx];
  const buttons = [...choicesEl.querySelectorAll('button')];
  buttons.forEach((b) => (b.disabled = true));

  if (picked === item.answer) {
    score += 10 + timeLeft;
    btn.classList.add('right');
    feedbackEl.textContent = 'Nice.';
  } else {
    btn.classList.add('wrong');
    buttons[item.answer].classList.add('right');
    feedbackEl.textContent = `Answer: ${item.options[item.answer].trim()}`;
  }

  scoreEl.textContent = `Score: ${score}`;
  nextBtn.classList.remove('hidden');
}

function handleNext() {
  idx += 1;
  if (idx < deck.length) {
    showQuestion();
  } else {
    finishQuiz();
  }
}

function finishQuiz() {
  clearInterval(timerId);
  quizScreen.classList.add('hidden');
  endScreen.classList.remove('hidden');
  saveBest(score);
  finalSummaryEl.textContent = `You scored ${score} points across ${deck.length} questions.`;
}

startBtn.addEventListener('click', startQuiz);
restartBtn.addEventListener('click', startQuiz);
nextBtn.addEventListener('click', handleNext);

loadBest();
