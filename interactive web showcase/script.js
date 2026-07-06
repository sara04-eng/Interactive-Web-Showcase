/* ==========================================================================
   CHRONOS — script.js
   Three independent modules: navigation, tic-tac-toe game, analog clock.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initFooterYear();
  initMobileNav();
  initTicTacToe();
  initAnalogClock();
});

/* --------------------------------------------------------------------------
   Footer year
   -------------------------------------------------------------------------- */
function initFooterYear(){
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* --------------------------------------------------------------------------
   Mobile navigation toggle
   -------------------------------------------------------------------------- */
function initMobileNav(){
  const toggle = document.getElementById('navToggle');
  const nav = document.getElementById('mainNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close the menu once a link is tapped (mobile UX)
  nav.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   Tic Tac Toe game
   -------------------------------------------------------------------------- */
function initTicTacToe(){
  const boardEl = document.getElementById('board');
  if (!boardEl) return;

  const cells = Array.from(boardEl.querySelectorAll('.cell'));
  const statusEl = document.getElementById('gameStatus');
  const turnLabel = document.getElementById('turnLabel');
  const resetBtn = document.getElementById('resetGame');
  const scoreXEl = document.getElementById('scoreX');
  const scoreOEl = document.getElementById('scoreO');
  const scoreDEl = document.getElementById('scoreD');

  const WIN_LINES = [
    [0,1,2], [3,4,5], [6,7,8], // rows
    [0,3,6], [1,4,7], [2,5,8], // columns
    [0,4,8], [2,4,6]           // diagonals
  ];

  let board = Array(9).fill(null);
  let currentPlayer = 'X';
  let gameOver = false;
  let scores = { X: 0, O: 0, D: 0 };

  function render(){
    cells.forEach((cell, i) => {
      cell.textContent = board[i] || '';
      cell.classList.toggle('mark-x', board[i] === 'X');
      cell.classList.toggle('mark-o', board[i] === 'O');
      cell.disabled = Boolean(board[i]) || gameOver;
    });
    turnLabel.textContent = currentPlayer;
  }

  function checkWinner(){
    for (const line of WIN_LINES){
      const [a, b, c] = line;
      if (board[a] && board[a] === board[b] && board[a] === board[c]){
        return { winner: board[a], line };
      }
    }
    if (board.every(cell => cell)) return { winner: 'draw', line: [] };
    return null;
  }

  function handleCellClick(e){
    const index = Number(e.currentTarget.dataset.index);
    if (gameOver || board[index]) return;

    board[index] = currentPlayer;
    const result = checkWinner();

    if (result){
      gameOver = true;
      if (result.winner === 'draw'){
        statusEl.innerHTML = `It's a draw!`;
        scores.D++;
        scoreDEl.textContent = scores.D;
      } else {
        result.line.forEach(i => cells[i].classList.add('win-cell'));
        statusEl.innerHTML = `Player <strong>${result.winner}</strong> wins!`;
        scores[result.winner]++;
        (result.winner === 'X' ? scoreXEl : scoreOEl).textContent = scores[result.winner];
      }
    } else {
      currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
      statusEl.innerHTML = `Player <strong id="turnLabel">${currentPlayer}</strong>'s turn`;
    }
    render();
  }

  function resetBoard(){
    board = Array(9).fill(null);
    currentPlayer = 'X';
    gameOver = false;
    cells.forEach(cell => cell.classList.remove('win-cell'));
    statusEl.innerHTML = `Player <strong id="turnLabel">X</strong>'s turn`;
    render();
  }

  cells.forEach(cell => cell.addEventListener('click', handleCellClick));
  resetBtn.addEventListener('click', resetBoard);

  render();
}

/* --------------------------------------------------------------------------
   Analog + digital clock
   -------------------------------------------------------------------------- */
function initAnalogClock(){
  const hourHand = document.getElementById('hourHand');
  const minuteHand = document.getElementById('minuteHand');
  const secondHand = document.getElementById('secondHand');
  const digital = document.getElementById('digitalTime');
  if (!hourHand || !minuteHand || !secondHand) return;

  function updateClock(){
    const now = new Date();
    const hours = now.getHours() % 12;
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    // Each unit rotates proportionally, carrying over fractional progress
    // so the hands sweep smoothly rather than jumping between ticks.
    const secondsDeg = (seconds / 60) * 360;
    const minutesDeg = ((minutes + seconds / 60) / 60) * 360;
    const hoursDeg = ((hours + minutes / 60) / 12) * 360;

    hourHand.style.transform = `rotate(${hoursDeg}deg)`;
    minuteHand.style.transform = `rotate(${minutesDeg}deg)`;
    secondHand.style.transform = `rotate(${secondsDeg}deg)`;

    if (digital){
      const pad = n => String(n).padStart(2, '0');
      digital.textContent = `${pad(now.getHours())}:${pad(minutes)}:${pad(seconds)}`;
    }
  }

  updateClock();
  setInterval(updateClock, 1000);
}
