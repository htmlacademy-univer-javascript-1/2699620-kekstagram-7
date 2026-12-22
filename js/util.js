const getRandomInteger = (a, b) => {
  const lower = Math.ceil(Math.min(Math.abs(a), Math.abs(b)));
  const upper = Math.floor(Math.max(Math.abs(a), Math.abs(b)));
  const result = Math.random() * (upper - lower + 1) + lower;

  return Math.floor(result);
};

const getRandomArrayElement = (elements) =>
  elements[getRandomInteger(0, elements.length - 1)];

const debounce = (callback, timeoutDelay = 500) => {
  let timeoutId;

  return (...rest) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback(...rest), timeoutDelay);
  };
};

const shuffleArray = (elements) => {
  const shuffledElements = elements.slice();

  for (let i = shuffledElements.length - 1; i > 0; i -= 1) {
    const randomIndex = getRandomInteger(0, i);
    [shuffledElements[i], shuffledElements[randomIndex]] = [shuffledElements[randomIndex], shuffledElements[i]];
  }

  return shuffledElements;
};

export { getRandomInteger, getRandomArrayElement, debounce, shuffleArray };
