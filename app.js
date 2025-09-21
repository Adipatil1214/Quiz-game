let currentQuestion = 0;
let score = 0;
let questions = [];
let playerName = "";

// Elements
const startScreen = document.getElementById('start-screen');
const quizContainer = document.getElementById('quiz-container');
const leaderboardContainer = document.getElementById('leaderboard-container');
const playerNameInput = document.getElementById('player-name');
const startBtn = document.getElementById('start-btn');
const questionEl = document.getElementById('question');
const optionsEl = document.getElementById('options');
const nextBtn = document.getElementById('next-btn');
const counterEl = document.getElementById('counter');
const leaderboardEl = document.getElementById('leaderboard');
const restartBtn = document.getElementById('restart-btn');

// Audio (MP3)
const correctSound = new Audio('Audio/correct-6033.mp3');
const wrongSound = new Audio('Audio/buzzer-or-wrong-answer.mp3');

// Adjust volume (0.0 - 1.0)
correctSound.volume = 0.8; // slightly louder
wrongSound.volume = 0.3;   // softer wrong sound

// Unlock audio on first interaction
let audioUnlocked = false;
document.body.addEventListener('click', () => {
    if (!audioUnlocked) {
        correctSound.play().catch(() => {});
        correctSound.pause();
        correctSound.currentTime = 0;

        wrongSound.play().catch(() => {});
        wrongSound.pause();
        wrongSound.currentTime = 0;

        audioUnlocked = true;
    }
}, { once: true });

// Load questions
fetch('questions.json')
  .then(res => res.json())
  .then(data => {
    questions = data;
  });

// Start Quiz
startBtn.addEventListener('click', () => {
  playerName = playerNameInput.value.trim();
  if (!playerName) {
    alert("Please enter your name!");
    return;
  }
  startScreen.style.display = 'none';
  quizContainer.style.display = 'block';
  startQuiz();
});

// Shuffle helper
function shuffleArray(array) {
  let arr = array.slice();
  for (let i = arr.length -1; i > 0; i--) {
    let j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Start quiz
function startQuiz() {
  currentQuestion = 0;
  score = 0;
  questions = shuffleArray(questions).slice(0,10); // 10 random questions
  questions.forEach(q => q.options = shuffleArray(q.options)); // shuffle options
  updateCounter();
  showQuestion();
  nextBtn.style.display = "none";
}

// Update counter
function updateCounter() {
  counterEl.textContent = `Question ${currentQuestion + 1} / ${questions.length}`;
}

// Show question
function showQuestion() {
  if (currentQuestion >= questions.length) {
    endQuiz();
    return;
  }
  let q = questions[currentQuestion];
  questionEl.textContent = q.question;
  optionsEl.innerHTML = "";
  q.options.forEach(opt => {
    const btn = document.createElement('button');
    btn.textContent = opt;
    btn.className = 'option-btn';
    btn.addEventListener('click', () => selectAnswer(btn, q.answer));
    optionsEl.appendChild(btn);
  });
  nextBtn.style.display = "none";
  updateCounter();
}

// Select answer
function selectAnswer(button, correctAnswer) {
  if (button.textContent === correctAnswer) {
    score++;
    button.classList.add('correct');
    if (audioUnlocked) correctSound.play();
  } else {
    button.classList.add('wrong');
    if (audioUnlocked) wrongSound.play();
  }

  document.querySelectorAll('.option-btn').forEach(b => b.disabled = true);
  nextBtn.style.display = 'inline-block';
}

// Next question
nextBtn.addEventListener('click', () => {
  currentQuestion++;
  showQuestion();
});

// End quiz
function endQuiz() {
  quizContainer.style.display = 'none';
  saveScore();
  showLeaderboard();
}

// Save score to localStorage
function saveScore() {
  let leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
  leaderboard.push({name: playerName, score: score});
  leaderboard.sort((a,b) => b.score - a.score);
  localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
}

// Show leaderboard
function showLeaderboard() {
  leaderboardContainer.style.display = 'block';
  leaderboardEl.innerHTML = "";
  let leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
  leaderboard.forEach(entry => {
    const li = document.createElement('li');
    li.textContent = `${entry.name}: ${entry.score}`;
    leaderboardEl.appendChild(li);
  });
}

// Restart
restartBtn.addEventListener('click', () => {
  leaderboardContainer.style.display = 'none';
  startScreen.style.display = 'block';
  playerNameInput.value = '';
});
