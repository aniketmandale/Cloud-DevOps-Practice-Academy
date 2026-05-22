// app.js - Elevate: DevOps AI & Multi-Cloud Practice Application

// --- GLOBAL APP STATE ---
const state = {
  // Screen views
  currentScreen: 'dashboard-screen',
  activeCategory: 'all', // 'all', 'AI Infrastructure / LLMOps', 'Multi-Cloud Engineering', 'Core DevOps & GitOps', 'Junior Fundamentals'
  
  // Quiz state
  quizQuestions: [],
  currentQuestionIndex: 0,
  selectedAnswerIndex: null,
  answered: false,
  score: 0,
  points: 0,
  streak: 0,
  highestStreak: 0,
  timerSeconds: 0,
  timerInterval: null,
  
  // Persistent Statistics
  stats: {
    quizzesCompleted: 0,
    totalPoints: 0,
    maxStreak: 0,
    correctAnswersCount: 0,
    incorrectAnswersCount: 0
  },
  
  // Audio Settings
  soundEnabled: true,
  audioCtx: null
};

// --- AUDIO SYNTHESIS SYSTEM (Web Audio API) ---
function initAudio() {
  if (!state.audioCtx) {
    state.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (state.audioCtx.state === 'suspended') {
    state.audioCtx.resume();
  }
}

function playSound(type) {
  if (!state.soundEnabled) return;
  try {
    initAudio();
    const ctx = state.audioCtx;
    const now = ctx.currentTime;
    
    if (type === 'click') {
      // Short click sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.05);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } 
    else if (type === 'success') {
      // Pleasant double-tone arpeggio (C5 -> E5 -> G5)
      const tones = [523.25, 659.25, 783.99]; // C5, E5, G5
      tones.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);
        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 0.3);
      });
    } 
    else if (type === 'failure') {
      // Soft descending note (Ab3 -> F3)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(174.61, now + 0.25); // F3
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.linearRampToValueAtTime(0.001, now + 0.28);
      
      // Simple lowpass filter to make the saw sound warmer
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(600, now);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.3);
    } 
    else if (type === 'complete') {
      // Triumphant ascending arpeggio major chord
      const freqs = [261.63, 329.63, 392.00, 523.25, 659.25, 1046.50]; // C4, E4, G4, C5, E5, C6
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.06);
        gain.gain.setValueAtTime(0, now + idx * 0.06);
        gain.gain.linearRampToValueAtTime(0.12, now + idx * 0.06 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.4);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.06);
        osc.stop(now + idx * 0.06 + 0.5);
      });
    }
  } catch (err) {
    console.warn("Audio Context blocked or unsupported:", err);
  }
}

// --- LOCAL STORAGE STATS PERSISTENCE ---
function loadStats() {
  const saved = localStorage.getItem('devops_academy_stats');
  if (saved) {
    try {
      state.stats = JSON.parse(saved);
      state.highestStreak = state.stats.maxStreak || 0;
    } catch (e) {
      console.error("Error loading statistics:", e);
    }
  }
  updateDashboardStatsUI();
}

function saveStats() {
  localStorage.setItem('devops_academy_stats', JSON.stringify(state.stats));
  updateDashboardStatsUI();
}

// --- SCREEN SWITCHER ---
function showScreen(screenId) {
  // Hide active screen
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  
  // Show new screen
  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
    state.currentScreen = screenId;
  }
  
  // Custom screen entrance actions
  if (screenId === 'dashboard-screen') {
    stopTimer();
    updateDashboardStatsUI();
  }
}

// --- DASHBOARD UI UPDATING ---
function updateDashboardStatsUI() {
  document.getElementById('stat-completed').innerText = state.stats.quizzesCompleted;
  document.getElementById('stat-points').innerText = state.stats.totalPoints;
  document.getElementById('stat-streak').innerText = state.stats.maxStreak;
  
  // Calculate accuracy percentage
  const totalAnswers = state.stats.correctAnswersCount + state.stats.incorrectAnswersCount;
  const accuracy = totalAnswers > 0 ? Math.round((state.stats.correctAnswersCount / totalAnswers) * 100) : 0;
  document.getElementById('stat-accuracy').innerText = accuracy + '%';
  
  // Update header peak streak display
  const peakStreakEl = document.getElementById('peak-streak-val');
  if (peakStreakEl) {
    peakStreakEl.innerText = state.stats.maxStreak;
  }
  
  // Evaluate and render user badges
  evaluateBadges(accuracy);
}

function evaluateBadges(accuracy) {
  const points = state.stats.totalPoints;
  const completed = state.stats.quizzesCompleted;
  
  const badges = [
    { id: 'badge-cadet', unlocked: true }, // Always unlocked
    { id: 'badge-cloud', unlocked: points >= 500 },
    { id: 'badge-k8s', unlocked: completed >= 3 },
    { id: 'badge-llm', unlocked: points >= 1500 && accuracy >= 80 },
    { id: 'badge-overlord', unlocked: points >= 3000 && state.stats.maxStreak >= 10 }
  ];
  
  let currentBadge = 'Fresher Cadet';
  let badgeEmoji = '👶';
  
  badges.forEach(b => {
    const el = document.getElementById(b.id);
    if (el) {
      if (b.unlocked) {
        el.classList.add('unlocked');
      } else {
        el.classList.remove('unlocked');
      }
    }
  });
  
  if (points >= 3000 && state.stats.maxStreak >= 10) {
    currentBadge = 'Multi-Cloud Overlord';
    badgeEmoji = '👑';
  } else if (points >= 1500 && accuracy >= 80) {
    currentBadge = 'LLMOps Titan';
    badgeEmoji = '🤖';
  } else if (completed >= 3) {
    currentBadge = 'Kubernetes Knight';
    badgeEmoji = '🚀';
  } else if (points >= 500) {
    currentBadge = 'Cloud Practitioner';
    badgeEmoji = '☁️';
  }
  
  document.getElementById('profile-badge-name').innerText = currentBadge;
  document.getElementById('profile-badge-avatar').innerText = badgeEmoji;
}

// --- QUIZ TIMER SYSTEM ---
function startTimer() {
  state.timerSeconds = 0;
  const timerValEl = document.getElementById('timer-val');
  timerValEl.innerText = '00:00';
  
  stopTimer();
  
  state.timerInterval = setInterval(() => {
    state.timerSeconds++;
    const mins = Math.floor(state.timerSeconds / 60).toString().padStart(2, '0');
    const secs = (state.timerSeconds % 60).toString().padStart(2, '0');
    timerValEl.innerText = `${mins}:${secs}`;
  }, 1000);
}

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

// --- ADAPTIVE UNIQUE QUESTION SELECTOR ENGINE ---
function selectDynamicQuestions(category) {
  // Filter questions based on selected category
  let pool = [...window.quizQuestions];
  if (category !== 'all') {
    pool = window.quizQuestions.filter(q => q.category === category);
  }
  
  // Load seen question IDs from localStorage
  let seenIds = [];
  const savedSeen = localStorage.getItem('devops_academy_seen_questions');
  if (savedSeen) {
    try {
      seenIds = JSON.parse(savedSeen);
    } catch (e) {
      console.error("Error reading seen questions history:", e);
    }
  }
  
  // Find questions in the active pool that haven't been seen
  let unseen = pool.filter(q => !seenIds.includes(q.id));
  let seen = pool.filter(q => seenIds.includes(q.id));
  
  // If we don't have enough unseen questions in the pool to form a quiz (e.g. less than 10)
  // Let's reset the seen list for this specific category's IDs
  const minRequired = Math.min(10, pool.length);
  if (unseen.length < minRequired) {
    // Remove pool IDs from seenIds to recycle them
    const poolIds = pool.map(q => q.id);
    seenIds = seenIds.filter(id => !poolIds.includes(id));
    unseen = [...pool];
    seen = [];
  }
  
  // Shuffle both lists
  unseen.sort(() => 0.5 - Math.random());
  seen.sort(() => 0.5 - Math.random());
  
  // Assemble the 10 questions
  const selected = [];
  // Take unseen first
  while (selected.length < minRequired && unseen.length > 0) {
    selected.push(unseen.shift());
  }
  // Fill remainder from seen
  while (selected.length < minRequired && seen.length > 0) {
    selected.push(seen.shift());
  }
  
  // Mark selected questions as seen
  selected.forEach(q => {
    if (!seenIds.includes(q.id)) {
      seenIds.push(q.id);
    }
  });
  
  // Save updated list back to localStorage
  localStorage.setItem('devops_academy_seen_questions', JSON.stringify(seenIds));
  
  return selected;
}

// --- QUIZ LOGIC: SELECT UNIQUE QUESTIONS & RESET STATE ---
function startNewQuiz(category = 'all') {
  playSound('click');
  state.activeCategory = category;
  
  // Dynamically select questions utilizing our adaptive Seen-tracker
  state.quizQuestions = selectDynamicQuestions(category);
  
  // Reset quiz parameters
  state.currentQuestionIndex = 0;
  state.score = 0;
  state.points = 0;
  state.streak = 0;
  state.answered = false;
  state.selectedAnswerIndex = null;
  state.history = [];
  
  // Setup progress nodes in UI
  setupProgressNodes(state.quizQuestions.length);
  
  // Switch to screen and start
  showScreen('quiz-screen');
  startTimer();
  loadQuestion();
}

function setupProgressNodes(count) {
  const container = document.getElementById('progress-bar-container');
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const node = document.createElement('div');
    node.className = 'progress-node';
    if (i === 0) node.classList.add('active');
    container.appendChild(node);
  }
}

function loadQuestion() {
  const q = state.quizQuestions[state.currentQuestionIndex];
  
  // Update category and difficulty tags
  document.getElementById('quiz-cat-tag').innerText = q.category;
  document.getElementById('quiz-diff-tag').innerText = q.difficulty;
  
  // Update question text
  document.getElementById('quiz-question-text').innerText = q.question;
  
  // Handle Back Button Visibility Dynamically (Hide on first question, show otherwise)
  const btnPrev = document.getElementById('btn-prev-question');
  if (btnPrev) {
    if (state.currentQuestionIndex > 0) {
      btnPrev.style.opacity = '1';
      btnPrev.style.pointerEvents = 'all';
    } else {
      btnPrev.style.opacity = '0';
      btnPrev.style.pointerEvents = 'none';
    }
  }
  
  // Determine if this question was already answered in our history (back-navigation case)
  const isPreviouslyAnswered = state.currentQuestionIndex < state.history.length;
  
  if (isPreviouslyAnswered) {
    const historicalAnswer = state.history[state.currentQuestionIndex];
    state.answered = true;
    state.selectedAnswerIndex = historicalAnswer.selectedIndex;
    
    // Render options list with glows and disabled states
    const optionsContainer = document.getElementById('quiz-options-container');
    optionsContainer.innerHTML = '';
    
    q.options.forEach((optText, idx) => {
      const optionLetter = String.fromCharCode(65 + idx);
      const btn = document.createElement('button');
      btn.className = 'option-btn disabled';
      btn.setAttribute('data-index', idx);
      
      let optionStateIcon = '';
      
      if (idx === historicalAnswer.selectedIndex) {
        if (historicalAnswer.isCorrect) {
          btn.classList.add('correct');
          optionStateIcon = '✅';
        } else {
          btn.classList.add('incorrect');
          optionStateIcon = '❌';
        }
      } else if (idx === q.correctAnswer) {
        btn.classList.add('correct');
        optionStateIcon = '✅';
      }
      
      btn.innerHTML = `
        <div>
          <span class="option-letter">${optionLetter}</span>
          <span class="option-text">${escapeHtml(optText)}</span>
        </div>
        <span class="option-state-icon" style="${optionStateIcon ? 'display: block;' : ''}">${optionStateIcon}</span>
      `;
      
      optionsContainer.appendChild(btn);
      
      // Append explanation box directly below the correct option in DOM
      if (idx === q.correctAnswer) {
        setTimeout(() => {
          appendExplanationBox(btn, q.explanation);
        }, 10);
      }
    });
    
    // Immediately display the Next/Finish button
    const nextBtn = document.getElementById('btn-next-question');
    nextBtn.classList.add('visible');
    
    if (state.currentQuestionIndex === state.quizQuestions.length - 1) {
      nextBtn.innerHTML = `Finish Challenge 🏆`;
    } else {
      nextBtn.innerHTML = `Next Question <span>→</span>`;
    }
  } else {
    // STANDARD UNANSWERED STATE
    state.answered = false;
    state.selectedAnswerIndex = null;
    
    // Render normal active options list
    const optionsContainer = document.getElementById('quiz-options-container');
    optionsContainer.innerHTML = '';
    
    q.options.forEach((optText, idx) => {
      const optionLetter = String.fromCharCode(65 + idx);
      
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.setAttribute('data-index', idx);
      
      btn.innerHTML = `
        <div>
          <span class="option-letter">${optionLetter}</span>
          <span class="option-text">${escapeHtml(optText)}</span>
        </div>
        <span class="option-state-icon"></span>
      `;
      
      btn.addEventListener('click', () => handleOptionSelection(idx));
      optionsContainer.appendChild(btn);
    });
    
    // Hide Next Button until they answer
    const nextBtn = document.getElementById('btn-next-question');
    nextBtn.classList.remove('visible');
  }
  
  // Update progress nodes active state
  const nodes = document.querySelectorAll('.progress-node');
  nodes.forEach((node, idx) => {
    node.classList.remove('active');
    if (idx === state.currentQuestionIndex) {
      node.classList.add('active');
    }
  });
  
  // Update Live Score display
  document.getElementById('live-score-val').innerText = `${state.score}/${state.quizQuestions.length}`;
}

// --- OPTION SELECTION & GLOW FEEDBACK ENGINE ---
function handleOptionSelection(selectedIndex) {
  if (state.answered) return; // Prevent double clicking
  
  state.answered = true;
  state.selectedAnswerIndex = selectedIndex;
  
  const q = state.quizQuestions[state.currentQuestionIndex];
  const isCorrect = selectedIndex === q.correctAnswer;
  
  const optionsList = document.querySelectorAll('.option-btn');
  const clickedBtn = optionsList[selectedIndex];
  const correctBtn = optionsList[q.correctAnswer];
  
  // Update progress bar node
  const nodes = document.querySelectorAll('.progress-node');
  const currentNode = nodes[state.currentQuestionIndex];
  
  // Add to quiz history
  state.history.push({
    questionId: q.id,
    questionText: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    selectedIndex: selectedIndex,
    isCorrect: isCorrect,
    explanation: q.explanation
  });
  
  if (isCorrect) {
    // CORRECT CASE
    playSound('success');
    state.score++;
    state.streak++;
    
    // Check if new highest streak
    if (state.streak > state.highestStreak) {
      state.highestStreak = state.streak;
    }
    
    // Award points based on streak multiplier
    const multiplier = 1 + Math.floor(state.streak / 3); // Every 3 streak, multiplier goes up by 1 (max cap x3)
    const pointsEarned = 100 * Math.min(multiplier, 3);
    state.points += pointsEarned;
    
    // Apply visual glow correct state
    clickedBtn.classList.add('correct');
    clickedBtn.querySelector('.option-state-icon').innerHTML = '✅';
    
    if (currentNode) {
      currentNode.classList.add('correct');
    }
    
    // Append Explanation Box directly below the selected correct option
    appendExplanationBox(clickedBtn, q.explanation);
    
    // Trigger tiny score notification or visual multiplier cue
    showPointsToast(`+${pointsEarned} Pts! (Streak x${Math.min(multiplier, 3)})`, 'var(--success)');
  } 
  else {
    // INCORRECT CASE
    playSound('failure');
    state.streak = 0; // Reset streak
    
    // Apply visual glows
    clickedBtn.classList.add('incorrect');
    clickedBtn.querySelector('.option-state-icon').innerHTML = '❌';
    
    correctBtn.classList.add('correct');
    correctBtn.querySelector('.option-state-icon').innerHTML = '✅';
    
    if (currentNode) {
      currentNode.classList.add('incorrect');
    }
    
    // Append Explanation Box directly below the correct option
    appendExplanationBox(correctBtn, q.explanation);
    
    showPointsToast('Streak Reset!', 'var(--error)');
  }
  
  // Disable all option buttons
  optionsList.forEach(btn => {
    btn.classList.add('disabled');
  });
  
  // Show Next Button
  const nextBtn = document.getElementById('btn-next-question');
  nextBtn.classList.add('visible');
  
  // Update Next Button label if it's the last question
  if (state.currentQuestionIndex === state.quizQuestions.length - 1) {
    nextBtn.innerHTML = `Finish Challenge 🏆`;
  } else {
    nextBtn.innerHTML = `Next Question <span>→</span>`;
  }
}

// Dynamically create and slide open explanation panel directly below an element in the list
function appendExplanationBox(targetElement, explanationText) {
  // Ensure no existing explanation boxes
  const oldBox = document.querySelector('.explanation-box');
  if (oldBox) oldBox.remove();
  
  const box = document.createElement('div');
  box.className = 'explanation-box';
  box.innerHTML = `
    <div class="explanation-title">💡 Interview Guide Explanation</div>
    <div class="explanation-content">${explanationText}</div>
  `;
  
  // Insert immediately after the target element (the correct option) in the parent options container
  targetElement.parentNode.insertBefore(box, targetElement.nextSibling);
}

// Points floating notifications
function showPointsToast(message, color) {
  const container = document.body;
  const toast = document.createElement('div');
  toast.style.position = 'fixed';
  toast.style.bottom = '100px';
  toast.style.left = '50%';
  toast.style.transform = 'translateX(-50%) translateY(20px)';
  toast.style.background = 'rgba(10, 11, 16, 0.9)';
  toast.style.border = `1px solid ${color}`;
  toast.style.color = '#fff';
  toast.style.padding = '0.75rem 1.5rem';
  toast.style.borderRadius = '30px';
  toast.style.fontFamily = 'var(--font-sans)';
  toast.style.fontWeight = '800';
  toast.style.fontSize = '0.95rem';
  toast.style.boxShadow = `0 10px 20px rgba(0, 0, 0, 0.4), 0 0 15px ${color}44`;
  toast.style.zIndex = '1000';
  toast.style.opacity = '0';
  toast.style.transition = 'all 0.4s cubic-bezier(0.16, 1, 0.3, 1)';
  
  toast.innerText = message;
  container.appendChild(toast);
  
  // Trigger animation frame
  setTimeout(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  }, 10);
  
  // Fade out and remove
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(-20px)';
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 1800);
}

// --- QUIZ FLOW: NEXT QUESTION / COMPLETE QUIZ ---
function handleNextQuestion() {
  playSound('click');
  
  // Clean up any active explanation box
  const oldBox = document.querySelector('.explanation-box');
  if (oldBox) oldBox.remove();
  
  if (state.currentQuestionIndex < state.quizQuestions.length - 1) {
    state.currentQuestionIndex++;
    loadQuestion();
  } else {
    completeQuiz();
  }
}

function completeQuiz() {
  stopTimer();
  playSound('complete');
  
  // Update persistent stats
  state.stats.quizzesCompleted++;
  state.stats.totalPoints += state.points;
  
  if (state.highestStreak > state.stats.maxStreak) {
    state.stats.maxStreak = state.highestStreak;
  }
  
  const correctCount = state.score;
  const incorrectCount = state.quizQuestions.length - correctCount;
  
  state.stats.correctAnswersCount += correctCount;
  state.stats.incorrectAnswersCount += incorrectCount;
  
  // Save to LocalStorage
  saveStats();
  
  // Render results screen details
  const pct = Math.round((state.score / state.quizQuestions.length) * 100);
  const radial = document.getElementById('results-radial-score');
  radial.style.setProperty('--percentage', `${pct}%`);
  document.getElementById('results-score-num').innerHTML = `${state.score} <span>/ ${state.quizQuestions.length}</span>`;
  
  // Headline feedback based on percentage
  let headline = 'Good Try! Keep Learning 📖';
  let bodyText = "Multi-cloud and AI Infrastructure is vast. Set aside 10 minutes a day and watch your confidence grow!";
  
  if (pct === 100) {
    headline = 'Flawless Victory! Multi-Cloud Titan 👑';
    bodyText = "Perfect score! You possess the dynamic DevOps AI skills that top engineering companies are aggressively hiring for.";
  } else if (pct >= 80) {
    headline = 'Outstanding! Ready for Interviews 🚀';
    bodyText = "Exceptional performance! You demonstrated solid mastery of LLM architectures and orchestration concepts.";
  } else if (pct >= 50) {
    headline = 'Solid Foundation! Keep Pushing 👍';
    bodyText = "Great effort! You've got the basics down, now refine those advanced scenario questions to ace your upcoming interviews.";
  }
  
  document.getElementById('res-headline').innerText = headline;
  document.getElementById('res-body-text').innerText = bodyText;
  
  // Dynamic stats grids
  document.getElementById('res-correct').innerText = correctCount;
  document.getElementById('res-wrong').innerText = incorrectCount;
  document.getElementById('res-points').innerText = `+${state.points}`;
  
  // Generate interactive review breakdown
  generateReviewBreakdown();
  
  // Show results screen
  showScreen('results-screen');
}

// Render historical view of all answered questions of the quiz with colored correct/incorrect markings
function generateReviewBreakdown() {
  const container = document.getElementById('review-breakdown-container');
  container.innerHTML = '';
  
  state.history.forEach((h, idx) => {
    const card = document.createElement('div');
    card.className = 'review-question-card';
    
    const isCorrect = h.isCorrect;
    const statusText = isCorrect ? 'CORRECT ✅' : 'INCORRECT ❌';
    const statusClass = isCorrect ? 'correct' : 'incorrect';
    
    let optionsHtml = '';
    h.options.forEach((optText, optIdx) => {
      let optionClass = 'review-option-flat';
      
      // Selected Option was Correct
      if (h.selectedIndex === optIdx && isCorrect) {
        optionClass += ' selected-correct';
      }
      // Selected Option was Incorrect
      else if (h.selectedIndex === optIdx && !isCorrect) {
        optionClass += ' selected-incorrect';
      }
      // Highlight the correct option flatly
      else if (optIdx === h.correctAnswer) {
        optionClass += ' correct-answer';
      }
      
      optionsHtml += `
        <div class="${optionClass}">
          <strong>${String.fromCharCode(65 + optIdx)}.</strong> ${escapeHtml(optText)}
        </div>
      `;
    });
    
    card.innerHTML = `
      <div class="review-question-header">
        <span class="question-category" style="font-size: 0.65rem;">Q${idx + 1} • ${escapeHtml(state.quizQuestions[idx].category)}</span>
        <span class="review-status-tag ${statusClass}">${statusText}</span>
      </div>
      <div class="review-q-text">${escapeHtml(h.questionText)}</div>
      <div class="review-options-list">
        ${optionsHtml}
      </div>
      <div class="review-explanation">
        <strong>📚 Interview Insight:</strong> ${escapeHtml(h.explanation)}
      </div>
    `;
    
    container.appendChild(card);
  });
}

// --- UTILITY FUNCTIONS ---
function escapeHtml(text) {
  const div = document.createElement('div');
  div.innerText = text;
  return div.innerHTML;
}

// --- EVENT LISTENERS & INITS ---
document.addEventListener('DOMContentLoaded', () => {
  // Load persistent stats
  loadStats();
  
  // Handle start standard quiz button click
  const btnStartStandard = document.getElementById('btn-start-standard');
  if (btnStartStandard) {
    btnStartStandard.addEventListener('click', () => startNewQuiz('all'));
  }
  
  // Category quick-start cards click handler
  document.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('click', () => {
      const cat = card.getAttribute('data-category');
      startNewQuiz(cat);
    });
  });
  
  // Next question button click
  const btnNext = document.getElementById('btn-next-question');
  if (btnNext) {
    btnNext.addEventListener('click', handleNextQuestion);
  }
  
  // Back/Previous question button click
  const btnPrev = document.getElementById('btn-prev-question');
  if (btnPrev) {
    btnPrev.addEventListener('click', () => {
      playSound('click');
      if (state.currentQuestionIndex > 0) {
        // Clean up any active explanation box
        const oldBox = document.querySelector('.explanation-box');
        if (oldBox) oldBox.remove();
        
        state.currentQuestionIndex--;
        loadQuestion();
      }
    });
  }
  
  // Return to Dashboard from Results click
  const btnBackDashboard = document.getElementById('btn-back-dashboard');
  if (btnBackDashboard) {
    btnBackDashboard.addEventListener('click', () => {
      playSound('click');
      showScreen('dashboard-screen');
    });
  }
  
  // Restart Quiz button click
  const btnRestart = document.getElementById('btn-restart-quiz');
  if (btnRestart) {
    btnRestart.addEventListener('click', () => {
      startNewQuiz(state.activeCategory);
    });
  }
  
  // Sound toggle button click
  const btnSoundToggle = document.getElementById('sound-toggle');
  if (btnSoundToggle) {
    btnSoundToggle.addEventListener('click', () => {
      state.soundEnabled = !state.soundEnabled;
      if (state.soundEnabled) {
        btnSoundToggle.className = 'sound-toggle-btn sound-on';
        btnSoundToggle.innerHTML = '🔊 Sound On';
        playSound('click');
      } else {
        btnSoundToggle.className = 'sound-toggle-btn sound-off';
        btnSoundToggle.innerHTML = '🔇 Mute';
      }
    });
  }
  
  // Tab selector inside study hub
  const tabDashboard = document.getElementById('tab-btn-dashboard');
  const tabStudy = document.getElementById('tab-btn-study');
  
  if (tabDashboard) {
    tabDashboard.addEventListener('click', () => {
      playSound('click');
      tabStudy.classList.remove('active');
      tabDashboard.classList.add('active');
      showScreen('dashboard-screen');
    });
  }
  
  if (tabStudy) {
    tabStudy.addEventListener('click', () => {
      playSound('click');
      tabDashboard.classList.remove('active');
      tabStudy.classList.add('active');
      showScreen('study-screen');
    });
  }
  
  // Light/Dark Theme toggle button handler
  const btnThemeToggle = document.getElementById('theme-toggle');
  if (btnThemeToggle) {
    btnThemeToggle.addEventListener('click', () => {
      playSound('click');
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      btnThemeToggle.innerHTML = nextTheme === 'dark' ? '🌙' : '☀️';
    });
  }
});
