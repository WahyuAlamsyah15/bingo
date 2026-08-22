export const LINES = [
  ...Array.from({ length: 5 }, (_, row) => ({
    type: 'row',
    row,
    cells: Array.from({ length: 5 }, (_, column) => row * 5 + column),
  })),
  ...Array.from({ length: 5 }, (_, column) => ({
    type: 'col',
    col: column,
    cells: Array.from({ length: 5 }, (_, row) => row * 5 + column),
  })),
  {
    type: 'diag',
    diag: 'main',
    cells: Array.from({ length: 5 }, (_, index) => index * 5 + index),
  },
  {
    type: 'diag',
    diag: 'anti',
    cells: Array.from({ length: 5 }, (_, index) => index * 5 + (4 - index)),
  },
];

export function getCompletedLines(markGrid) {
  if (!Array.isArray(markGrid) || markGrid.length !== 25) return 0;

  return LINES.filter((line) => line.cells.every((index) => markGrid[index])).length;
}

export function getCompletedLineDetails(markGrid) {
  if (!Array.isArray(markGrid) || markGrid.length !== 25) return [];

  return LINES.filter((line) => line.cells.every((index) => markGrid[index]));
}

export function checkBingo(markGrid) {
  return getCompletedLines(markGrid) > 0;
}

export function validateBingo(card, marks, calledHistory) {
  if (!Array.isArray(card) || !Array.isArray(marks) || card.length !== 25 || marks.length !== 25) {
    return false;
  }

  const called = new Set(calledHistory);
  const validMarks = marks.map((marked, index) => {
    const value = card[index];
    return marked && called.has(value);
  });

  return checkBingo(validMarks);
}

export function getBingoProgress(marks) {
  return Math.min(getCompletedLines(marks), 5);
}
