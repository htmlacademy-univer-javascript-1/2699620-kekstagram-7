const DEFAULT_SCALE = 100;
const SCALE_STEP = 25;
const MIN_SCALE = 25;
const MAX_SCALE = 100;

const effects = {
  chrome: {
    range: { min: 0, max: 1 },
    step: 0.1,
    start: 1,
    filter: (value) => `grayscale(${value})`,
  },
  sepia: {
    range: { min: 0, max: 1 },
    step: 0.1,
    start: 1,
    filter: (value) => `sepia(${value})`,
  },
  marvin: {
    range: { min: 0, max: 100 },
    step: 1,
    start: 100,
    filter: (value) => `invert(${value}%)`,
  },
  phobos: {
    range: { min: 0, max: 3 },
    step: 0.1,
    start: 3,
    filter: (value) => `blur(${value}px)`,
  },
  heat: {
    range: { min: 1, max: 3 },
    step: 0.1,
    start: 3,
    filter: (value) => `brightness(${value})`,
  },
};

const scaleSmallerButtonElement = document.querySelector('.scale__control--smaller');
const scaleBiggerButtonElement = document.querySelector('.scale__control--bigger');
const scaleValueElement = document.querySelector('.scale__control--value');
const previewImageElement = document.querySelector('.img-upload__preview img');
const effectSliderContainerElement = document.querySelector('.img-upload__effect-level');
const effectSliderElement = document.querySelector('.effect-level__slider');
const effectLevelValueElement = document.querySelector('.effect-level__value');
const effectRadioElements = document.querySelectorAll('.effects__radio');

let selectedEffect = 'none';
let isImageEditingInitialized = false;

const setScale = (scale) => {
  const boundedScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
  scaleValueElement.value = `${boundedScale}%`;
  previewImageElement.style.transform = `scale(${boundedScale / 100})`;
};

const onScaleSmallerButtonClick = () => {
  setScale(parseInt(scaleValueElement.value, 10) - SCALE_STEP);
};

const onScaleBiggerButtonClick = () => {
  setScale(parseInt(scaleValueElement.value, 10) + SCALE_STEP);
};

const onEffectSliderUpdate = (values, handle) => {
  const value = Number(values[handle]);
  effectLevelValueElement.value = String(value);

  if (selectedEffect !== 'none') {
    previewImageElement.style.filter = effects[selectedEffect].filter(value);
  }
};

const setEffect = (effect) => {
  selectedEffect = effect;

  if (effect === 'none') {
    effectSliderContainerElement.classList.add('hidden');
    effectLevelValueElement.value = '100';
    previewImageElement.style.removeProperty('filter');
    return;
  }

  const configuration = effects[effect];
  effectSliderContainerElement.classList.remove('hidden');
  effectSliderElement.noUiSlider.updateOptions({
    range: configuration.range,
    step: configuration.step,
  });
  effectSliderElement.noUiSlider.set(configuration.start);
};

const onEffectRadioChange = (evt) => setEffect(evt.currentTarget.value);

const initImageEditing = () => {
  if (isImageEditingInitialized) {
    return;
  }

  noUiSlider.create(effectSliderElement, {
    range: { min: 0, max: 100 },
    start: 100,
    step: 1,
    connect: 'lower',
  });

  effectSliderElement.noUiSlider.on('update', onEffectSliderUpdate);
  scaleSmallerButtonElement.addEventListener('click', onScaleSmallerButtonClick);
  scaleBiggerButtonElement.addEventListener('click', onScaleBiggerButtonClick);
  effectRadioElements.forEach((radio) => {
    radio.addEventListener('change', onEffectRadioChange);
  });
  isImageEditingInitialized = true;
};

const destroyImageEditing = () => {
  if (!isImageEditingInitialized) {
    return;
  }

  scaleSmallerButtonElement.removeEventListener('click', onScaleSmallerButtonClick);
  scaleBiggerButtonElement.removeEventListener('click', onScaleBiggerButtonClick);
  effectRadioElements.forEach((radio) => {
    radio.removeEventListener('change', onEffectRadioChange);
  });
  effectSliderElement.noUiSlider.destroy();
  isImageEditingInitialized = false;
};

const resetImageEditing = () => {
  setScale(DEFAULT_SCALE);
  effectRadioElements.forEach((radio) => {
    radio.checked = radio.value === 'none';
  });
  setEffect('none');
};

export { initImageEditing, destroyImageEditing, resetImageEditing };
