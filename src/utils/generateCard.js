function shuffle(values) {
  for (let index = values.length - 1; index > 0; index -= 1) {
    const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0] % (index + 1);
    [values[index], values[randomIndex]] = [values[randomIndex], values[index]];
  }

  return values;
}

export function generateCard() {
  return shuffle(Array.from({ length: 25 }, (_, index) => index + 1));
}

export function createInitialMarks() {
  return Array.from({ length: 25 }, () => false);
}

export function createNumberPool() {
  return Array.from({ length: 25 }, (_, index) => index + 1);
}
