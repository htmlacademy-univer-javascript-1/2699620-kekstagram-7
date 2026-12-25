const getRandomInteger = (minimum, maximum) => {
  const lower = Math.ceil(Math.min(Math.abs(minimum), Math.abs(maximum)));
  const upper = Math.floor(Math.max(Math.abs(minimum), Math.abs(maximum)));
  const result = Math.random() * (upper - lower + 1) + lower;

  return Math.floor(result);
};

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

export { debounce, shuffleArray };
