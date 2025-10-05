// --- Quiz Data ---
const quizQuestions = [
  {
    question: "What does 'DOM' stand for in web development?",
    options: ["Document Object Model", "Data Oriented Module", "Design Optimization Method", "Digital Output Manager"],
    answer: "Document Object Model"
  },
  {
    question: "Which JavaScript keyword is used to declare a block-scoped local variable?",
    options: ["var", "let", "const", "global"],
    answer: "let"
  },
  {
    question: "In the context of CSS, what does 'specificity' determine?",
    options: ["The speed of style rendering", "Which style rule is applied", "The order of element nesting", "Whether a style is inheritable"],
    answer: "Which style rule is applied"
  },
  {
    question: "Which HTTP method is typically used to retrieve data from a server?",
    options: ["POST", "PUT", "DELETE", "GET"],
    answer: "GET"
  },
  {
    question: "What is the primary purpose of the 'useEffect' hook in React?",
    options: ["To manage state updates", "To perform side effects", "To define component props", "To create a functional component"],
    answer: "To perform side effects"
  }
];

// --- Quiz State ---
let currentQuestionIndex = 0;
let score = 0;
let timeLeft = 0;
let timerInterval;
const TIME_PER_QUESTION = 15;
let db = null, auth = null, currentUserId = 'local-user', currentAppId = 'default-app-id';
let highestScore = 0;
let isAnswered = false;

// --- Elements ---
const startScreen = document.getElementById('start-screen');
const startButton = document.getElementById('start-button');
const quizDisplay = document.getElementById('quiz-display');
const resultsScreen = document.getElementById('results-screen');
const timeLeftEl = document.getElementById('time-left');
const scoreEl = document.getElementById('current-score');
const questionNumberEl = document.getElementById('question-number');
const questionTextEl = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const feedbackArea = document.getElementById('feedback-area');
const nextButton = document.getElementById('next-button');
const finalScoreEl = document.getElementById('final-score');
const highScoreDisplayEl = document.getElementById('high-score-display');
const restartButton = document.getElementById('restart-button');
const firebaseStatusEl = document.getElementById('firebase-status');
const userIdSpan = document.getElementById('user-id-span');

// --- Firebase Ready Callback (from firebase-init.js) ---
window.firebaseReady = (database, authInstance, uid, appId) => {
  db = database;
  auth = authInstance;
  currentUserId = uid;
  currentAppId = appId;

  userIdSpan.textContent = uid;
  firebaseStatusEl.textContent = db ? 'Database Ready. Highest score tracking active.' : 'Running locally (No score tracking).';
};

// --- Quiz Functions ---
function startQuiz() {
  currentQuestionIndex = 0;
  score = 0;
  scoreEl.textContent = score;
  startScreen.classList.add('hidden');
  resultsScreen.classList.add('hidden');
  quizDisplay.classList.remove('hidden');
  showQuestion();
  startTimer();
}

function startTimer() {
  timeLeft = TIME_PER_QUESTION;
  timeLeftEl.textContent = timeLeft;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timeLeft--;
    timeLeftEl.textContent = timeLeft;
    if (timeLeft <= 0) handleTimeOut();
  }, 1000);
}

function handleTimeOut() {
  clearInterval(timerInterval);
  const currentQuestion = quizQuestions[currentQuestionIndex];
  feedbackArea.innerHTML = `<p class="text-red-400 font-bold">Time's up! Correct: ${currentQuestion.answer}</p>`;
  disableOptions(currentQuestion.answer, null);
  enableNextButton();
}

function showQuestion() {
  isAnswered = false;
  feedbackArea.innerHTML = '';
  disableNextButton();
  const question = quizQuestions[currentQuestionIndex];
  questionNumberEl.textContent = `Question ${currentQuestionIndex + 1} of ${quizQuestions.length}`;
  questionTextEl.textContent = question.question;
  optionsContainer.innerHTML = '';

  question.options.forEach(option => {
    const button = document.createElement('button');
    button.textContent = option;
    button.classList.add('option-button', 'p-4', 'bg-gray-700', 'text-left', 'rounded-xl', 'text-gray-100', 'font-medium');
    button.onclick = () => handleAnswer(option, button);
    optionsContainer.appendChild(button);
  });

  startTimer();
}

function handleAnswer(selectedOption, button) {
  if (isAnswered) return;
  isAnswered = true;
  clearInterval(timerInterval);

  const correctAnswer = quizQuestions[currentQuestionIndex].answer;
  disableOptions(correctAnswer, selectedOption);

  if (selectedOption === correctAnswer) {
    score++;
    scoreEl.textContent = score;
    feedbackArea.innerHTML = `<p class="text-green-400 font-bold">Correct! +1 Point</p>`;
  } else {
    feedbackArea.innerHTML = `<p class="text-red-400 font-bold">Incorrect! Correct: ${correctAnswer}</p>`;
  }

  enableNextButton();
}

function disableOptions(correctAnswer, selectedOption) {
  const optionButtons = optionsContainer.querySelectorAll('.option-button');
  optionButtons.forEach(btn => {
    btn.disabled = true;
    if (btn.textContent === correctAnswer) btn.classList.add('correct');
    else if (btn.textContent === selectedOption) btn.classList.add('wrong');
  });
}

function enableNextButton() {
  nextButton.disabled = false;
  nextButton.classList.remove('button-disabled');
  nextButton.classList.add('bg-indigo-600', 'hover:bg-indigo-700', 'text-white');
}

function disableNextButton() {
  nextButton.disabled = true;
  nextButton.classList.add('button-disabled', 'bg-gray-700');
  nextButton.classList.remove('bg-indigo-600', 'hover:bg-indigo-700', 'text-white');
}

function nextQuestion() {
  currentQuestionIndex++;
  if (currentQuestionIndex < quizQuestions.length) showQuestion();
  else showResults();
}

function showResults() {
  clearInterval(timerInterval);
  quizDisplay.classList.add('hidden');
  resultsScreen.classList.remove('hidden');
  finalScoreEl.textContent = score;
}

// --- Event Listeners ---
startButton.addEventListener('click', startQuiz);
nextButton.addEventListener('click', nextQuestion);
restartButton.addEventListener('click', startQuiz);
window.onload = () => lucide.createIcons();
