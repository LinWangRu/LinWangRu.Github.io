'use strict';

const StationGrid = (() => {
  const size = 4;
  const cells = Array.from({ length: size * size }, (_, index) => index);
  const adjacent = cells.map(cell => cells.filter(other =>
    Math.max(Math.abs(Math.floor(cell / size) - Math.floor(other / size)),
      Math.abs(cell % size - other % size)) === 1));
  const maskOf = indices => indices.reduce((mask, cell) => mask | (1 << cell), 0);
  const rings = adjacent.map(maskOf);
  const initialBoard = maskOf([0, 1, 3, 4, 7, 10, 12, 13, 15]);
  const infected = (board, cell) => Boolean(board & (1 << cell));
  const count = board => cells.filter(cell => infected(board, cell)).length;

  function pulse(board, cell) {
    if (!board || !Number.isInteger(cell) || cell < 0 || cell >= cells.length || infected(board, cell)) return null;
    const cleared = board & rings[cell];
    const remaining = board & ~cleared;
    // 清空后继电器立即断电，先于放电格的过载结算。
    return { cleared, board: remaining ? remaining | (1 << cell) : 0 };
  }

  return { size, cells, adjacent, initialBoard, infected, count, pulse };
})();

function createStationPuzzle(audio) {
  const grid = StationGrid;
  const byId = id => document.getElementById(id);
  const panel = byId('station');
  const boardElement = byId('station-board');
  const reset = byId('station-reset');
  const depart = byId('station-depart');
  const status = byId('station-status');
  let phase = 'playing';
  let board = grid.initialBoard;
  let moves = 0;
  let message = '选择一个电力格放电。';

  function preview(cell = -1) {
    const range = phase === 'playing' && cell >= 0 && !grid.infected(board, cell) ? grid.adjacent[cell] : null;
    tiles.forEach((tile, index) => tile.classList.toggle('in-range', Boolean(range?.includes(index))));
  }

  function play(cell) {
    if (phase !== 'playing') return;
    const move = grid.pulse(board, cell);
    if (!move) return;
    board = move.board;
    moves += 1;
    const cleared = grid.count(move.cleared);
    if (!board) {
      phase = 'won';
      message = `净化完成。共用 ${moves} 步，空间站供电已恢复。`;
      audio('victory');
    } else if (cleared) {
      message = `已清除 ${cleared} 格病毒，放电格过载。`;
      audio('puzzleClear');
    } else {
      message = '周围没有病毒，放电格因溢出受到感染。';
      audio('puzzleSpill');
    }
    preview();
    renderBoard(cell, move.cleared);
    if (phase === 'won') depart.focus();
  }

  const tiles = grid.cells.map(cell => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'station-tile';
    const mark = document.createElement('i');
    mark.className = 'station-mark';
    tile.append(mark);
    tile.addEventListener('click', () => play(cell));
    tile.addEventListener('pointerenter', () => preview(cell));
    tile.addEventListener('pointerleave', () => preview());
    tile.addEventListener('focus', () => preview(cell));
    tile.addEventListener('blur', () => preview());
    return tile;
  });
  boardElement.append(...tiles);

  function renderBoard(origin = -1, cleared = 0) {
    panel.dataset.phase = phase;
    boardElement.inert = phase !== 'playing';
    depart.hidden = phase !== 'won';
    byId('virus-count').textContent = String(grid.count(board)).padStart(2, '0');
    byId('pulse-count').textContent = String(moves).padStart(2, '0');
    tiles.forEach((tile, cell) => {
      const virus = grid.infected(board, cell);
      tile.dataset.kind = virus ? 'virus' : 'power';
      tile.classList.toggle('discharged', cell === origin);
      tile.classList.toggle('cleaned', grid.infected(cleared, cell));
      tile.setAttribute('aria-disabled', String(virus));
      tile.setAttribute('aria-label', `第 ${Math.floor(cell / grid.size) + 1} 行第 ${cell % grid.size + 1} 列，${virus ? '病毒格' : '电力格'}`);
    });
    status.textContent = message;
  }

  function resetBoard() {
    phase = 'playing';
    board = grid.initialBoard;
    moves = 0;
    message = '选择一个电力格放电。';
    renderBoard();
    tiles.find((tile, cell) => !grid.infected(board, cell)).focus();
  }

  reset.addEventListener('click', () => {
    audio('click');
    resetBoard();
  });

  return {
    open() {
      panel.hidden = false;
      resetBoard();
    },
    close() {
      panel.hidden = true;
    },
  };
}
