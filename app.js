// ====== BANK SOAL (kamu tinggal tambah) ======
const QUESTION_BANK = {
  mat: [
    { q: "12 + 8 = ...", c: ["18", "19", "20", "22"], a: 2 },
    { q: "25 - 9 = ...", c: ["14", "16", "18", "20"], a: 1 },
    { q: "3 x 7 = ...", c: ["18", "21", "24", "27"], a: 1 },
    { q: "36 ÷ 6 = ...", c: ["5", "6", "7", "8"], a: 1 },
  ],
  indo: [
    { q: "Antonim kata 'besar' adalah ...", c: ["luas", "kecil", "tinggi", "panjang"], a: 1 },
    { q: "Kata baku dari 'akte' adalah ...", c: ["akte", "akta", "akhta", "aktae"], a: 1 },
    { q: "Sinonim 'cerdas' adalah ...", c: ["pandai", "lambat", "lemah", "malas"], a: 0 },
    { q: "Kalimat tanya biasanya diakhiri tanda ...", c: [".", "!", "?", ","], a: 2 },
  ],
  ipas: [
    { q: "Sumber energi terbesar di bumi adalah ...", c: ["Bulan", "Matahari", "Bintang", "Awan"], a: 1 },
    { q: "Perubahan air menjadi uap disebut ...", c: ["mencair", "membeku", "mengembun", "menguap"], a: 3 },
    { q: "Alat pernapasan manusia adalah ...", c: ["paru-paru", "lambung", "ginjal", "hati"], a: 0 },
    { q: "Gaya yang membuat benda jatuh ke bumi adalah ...", c: ["magnet", "gravitasi", "listrik", "gesek"], a: 1 },
  ],
  pai: [
    { q: "Rukun Islam berjumlah ...", c: ["3", "4", "5", "6"], a: 2 },
    { q: "Kitab suci umat Islam adalah ...", c: ["Injil", "Taurat", "Zabur", "Al-Qur'an"], a: 3 },
    { q: "Shalat wajib sehari semalam berjumlah ...", c: ["3", "5", "7", "10"], a: 1 },
    { q: "Nabi terakhir adalah Nabi ...", c: ["Ibrahim", "Musa", "Muhammad", "Isa"], a: 2 },
  ],
};

// ====== UTIL ======
const $ = (id) => document.getElementById(id);

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ====== STATE ======
let questions = [];
let idx = 0;
let score = 0;
let correct = 0;
let wrong = 0;
let locked = false;

let timerId = null;
let timeLeft = 60;

// ====== SCREEN SWITCH ======
function show(screen) {
  $("screen-home").classList.add("hidden");
  $("screen-game").classList.add("hidden");
  $("screen-result").classList.add("hidden");
  $(screen).classList.remove("hidden");
}

// ====== GAME LOGIC ======
function startGame() {
  const subject = $("subject").value;
  const count = parseInt($("count").value, 10);
  timeLeft = parseInt($("time").value, 10);

  const bank = QUESTION_BANK[subject] || [];
  if (bank.length === 0) {
    alert("Soal untuk pelajaran ini belum ada.");
    return;
  }

  questions = shuffle(bank).slice(0, Math.min(count, bank.length));
  idx = 0; score = 0; correct = 0; wrong = 0; locked = false;

  $("qTotal").textContent = String(questions.length);
  $("score").textContent = "0";
  $("timer").textContent = String(timeLeft);

  show("screen-game");
  renderQuestion();
  startTimer();
}

function startTimer() {
  if (timerId) clearInterval(timerId);
  timerId = setInterval(() => {
    timeLeft--;
    $("timer").textContent = String(timeLeft);
    if (timeLeft <= 0) finishGame();
  }, 1000);
}

function renderQuestion() {
  locked = false;
  $("feedback").textContent = "";
  $("btnNext").classList.add("hidden");

  const q = questions[idx];
  $("qIndex").textContent = String(idx + 1);
  $("question").textContent = q.q;

  const wrap = $("choices");
  wrap.innerHTML = "";

  q.c.forEach((text, i) => {
    const btn = document.createElement("button");
    btn.className = "choice";
    btn.textContent = text;
    btn.onclick = () => choose(i, btn);
    wrap.appendChild(btn);
  });
}

function choose(choiceIndex, btnEl) {
  if (locked) return;
  locked = true;

  const q = questions[idx];
  const isCorrect = choiceIndex === q.a;

  // mark buttons
  const buttons = Array.from(document.querySelectorAll(".choice"));
  buttons.forEach((b, i) => {
    if (i === q.a) b.classList.add("correct");
  });
  if (!isCorrect) btnEl.classList.add("wrong");

  if (isCorrect) {
    score += 10;
    correct++;
    $("feedback").textContent = "✅ Benar!";
  } else {
    wrong++;
    $("feedback").textContent = "❌ Salah!";
  }

  $("score").textContent = String(score);
  $("btnNext").classList.remove("hidden");
}

function nextQuestion() {
  idx++;
  if (idx >= questions.length) finishGame();
  else renderQuestion();
}

function finishGame() {
  if (timerId) clearInterval(timerId);

  $("finalScore").textContent = String(score);
  $("correct").textContent = String(correct);
  $("wrong").textContent = String(wrong);

  const maxScore = questions.length * 10;
  const ratio = maxScore ? score / maxScore : 0;

  let stars = "⭐";
  if (ratio >= 0.9) stars = "⭐⭐⭐";
  else if (ratio >= 0.7) stars = "⭐⭐";
  $("stars").textContent = stars;

  show("screen-result");
}

// ====== EVENTS ======
$("btnStart").onclick = startGame;
$("btnNext").onclick = nextQuestion;
$("btnRestart").onclick = () => show("screen-home");
