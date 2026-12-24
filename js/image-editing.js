const scaleSmallerButton = document.querySelector('.scale__control--smaller');
const scaleBiggerButton = document.querySelector('.scale__control--bigger');
const scaleValue = document.querySelector('.scale__control--value');
const previewImage = document.querySelector('.img-upload__preview img');
const effectSliderContainer = document.querySelector('.img-upload__effect-level');
const effectSliderElement = document.querySelector('.effect-level__slider');
const effectLevelValue = document.querySelector('.effect-level__value');
const effectRadios = document.querySelectorAll('.effects__radio');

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

let selectedEffect = 'none';
let isImageEditingInitialized = false;

const setScale = (scale) => {
  const boundedScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
  scaleValue.value = `${boundedScale}%`;
  previewImage.style.transform = `scale(${boundedScale / 100})`;
};

const onScaleSmallerButtonClick = () => {
  setScale(parseInt(scaleValue.value, 10) - SCALE_STEP);
};

const onScaleBiggerButtonClick = () => {
  setScale(parseInt(scaleValue.value, 10) + SCALE_STEP);
};

const onEffectSliderUpdate = (values, handle) => {
  const value = Number(values[handle]);
  effectLevelValue.value = String(value);

  if (selectedEffect !== 'none') {
    previewImage.style.filter = effects[selectedEffect].filter(value);
  }
};

const setEffect = (effect) => {
  selectedEffect = effect;

  if (effect === 'none') {
    effectSliderContainer.classList.add('hidden');
    effectLevelValue.value = '100';
    previewImage.style.removeProperty('filter');
    return;
  }

  const configuration = effects[effect];
  effectSliderContainer.classList.remove('hidden');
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
  scaleSmallerButton.addEventListener('click', onScaleSmallerButtonClick);
  scaleBiggerButton.addEventListener('click', onScaleBiggerButtonClick);
  effectRadios.forEach((radio) => {
    radio.addEventListener('change', onEffectRadioChange);
  });
  isImageEditingInitialized = true;
};

const destroyImageEditing = () => {
  if (!isImageEditingInitialized) {
    return;
  }

  scaleSmallerButton.removeEventListener('click', onScaleSmallerButtonClick);
  scaleBiggerButton.removeEventListener('click', onScaleBiggerButtonClick);
  effectRadios.forEach((radio) => {
    radio.removeEventListener('change', onEffectRadioChange);
  });
  effectSliderElement.noUiSlider.destroy();
  isImageEditingInitialized = false;
};

const resetImageEditing = () => {
  setScale(DEFAULT_SCALE);
  effectRadios.forEach((radio) => {
    radio.checked = radio.value === 'none';
  });
  setEffect('none');
};

export { initImageEditing, destroyImageEditing, resetImageEditing };
