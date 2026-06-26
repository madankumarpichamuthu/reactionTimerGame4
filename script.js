const lightsGrid = document.getElementById('lightsGrid');
const roundLabel = document.getElementById('roundLabel');
const timeLabel = document.getElementById('timeLabel');
const averageLabel = document.getElementById('averageLabel');
const actionButton = document.getElementById('actionButton');
const resetButton = document.getElementById('resetButton');

const lights = [];
let currentRound = 0;
let reactionTimes = [];
let activeIndex = null;
let waitingForHit = false;
let startTime = 0;
let timeoutId = null;

function createLights() {
  for (let i = 0; i < 10; i += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'light-button';
    button.textContent = i + 1;
    button.dataset.index = String(i);
    button.addEventListener('click', () => handleLightClick(i));
    lightsGrid.appendChild(button);
    lights.push(button);
  }
}

function setRoundLabel() {
  roundLabel.textContent = `${currentRound} / 10`;
}

function setTimeLabel(value) {
  timeLabel.textContent = value;
}

function setAverageLabel(value) {
  averageLabel.textContent = value;
}

function setStatus(message) {
  const statusPanel = document.querySelector('.status-panel');
  statusPanel.dataset.status = message;
}

function clearActiveLight() {
  if (activeIndex !== null) {
    lights[activeIndex].classList.remove('active');
    activeIndex = null;
  }
}

function resetGame() {
  clearTimeout(timeoutId);
  currentRound = 0;
  reactionTimes = [];
  waitingForHit = false;
  startTime = 0;
  clearActiveLight();
  setRoundLabel();
  setTimeLabel('--');
  setAverageLabel('--');
  actionButton.textContent = 'Start Game';
  setStatus('Ready');
}

function finishGame() {
  waitingForHit = false;
  clearActiveLight();
  actionButton.textContent = 'Play Again';
  setStatus('Finished — check your average reaction time.');
}

function nextLight() {
  if (currentRound >= 10) {
    finishGame();
    return;
  }

  currentRound += 1;
  setRoundLabel();
  setStatus('Get ready for the next light...');
  clearActiveLight();
  waitingForHit = false;

  const delay = 700 + Math.random() * 1200;
  timeoutId = setTimeout(() => {
    const nextIndex = pickNextIndex();
    activeIndex = nextIndex;
    lights[activeIndex].classList.add('active');
    startTime = performance.now();
    waitingForHit = true;
    setStatus('Click the glowing light!');
  }, delay);
}

function pickNextIndex() {
  let nextIndex = Math.floor(Math.random() * lights.length);
  if (lights.length > 1 && nextIndex === activeIndex) {
    nextIndex = (nextIndex + 1) % lights.length;
  }
  return nextIndex;
}

function handleLightClick(index) {
  if (!waitingForHit) {
    return;
  }

  if (index !== activeIndex) {
    setStatus('Wrong light — click the glowing one.');
    return;
  }

  const reactionTime = (performance.now() - startTime) / 1000;
  reactionTimes.push(reactionTime);
  setTimeLabel(`${reactionTime.toFixed(3)} s`);
  const average = reactionTimes.reduce((sum, value) => sum + value, 0) / reactionTimes.length;
  setAverageLabel(`${average.toFixed(3)} s`);

  waitingForHit = false;
  lights[activeIndex].classList.remove('active');
  activeIndex = null;
  setStatus('Great hit! Preparing next light...');

  if (currentRound >= 10) {
    finishGame();
    return;
  }

  timeoutId = setTimeout(nextLight, 700);
}

actionButton.addEventListener('click', () => {
  if (actionButton.textContent === 'Start Game' || actionButton.textContent === 'Play Again') {
    resetGame();
    actionButton.textContent = 'Stop';
    nextLight();
    return;
  }

  if (actionButton.textContent === 'Stop') {
    resetGame();
  }
});

resetButton.addEventListener('click', resetGame);

createLights();
resetGame();
