import { debounce, shuffleArray } from './util.js';

const RANDOM_PHOTOS_COUNT = 10;
const DEBOUNCE_DELAY = 500;

const Filter = {
  DEFAULT: 'default',
  RANDOM: 'random',
  DISCUSSED: 'discussed',
};

const filtersContainer = document.querySelector('.img-filters');
const filterButtons = filtersContainer.querySelectorAll('.img-filters__button');
const defaultButton = filtersContainer.querySelector('#filter-default');
const randomButton = filtersContainer.querySelector('#filter-random');
const discussedButton = filtersContainer.querySelector('#filter-discussed');

let activeFilter = Filter.DEFAULT;
let photosData = [];
let discussedPhotos = [];

const sortByComments = (photos) =>
  [...photos].sort((photoA, photoB) => photoB.comments.length - photoA.comments.length);

const getFilteredPhotos = (filter) => {
  switch (filter) {
    case Filter.RANDOM:
      return shuffleArray(photosData).slice(0, RANDOM_PHOTOS_COUNT);
    case Filter.DISCUSSED:
      return discussedPhotos;
    case Filter.DEFAULT:
    default:
      return photosData;
  }
};

const showFilters = () => {
  filtersContainer.classList.remove('img-filters--inactive');
};

const initFilters = (photos, onFilterChange) => {
  photosData = photos;
  discussedPhotos = sortByComments(photos);

  const updatePhotos = debounce(() => {
    onFilterChange(getFilteredPhotos(activeFilter));
  }, DEBOUNCE_DELAY);

  const onButtonClick = (evt) => {
    const clickedButton = evt.currentTarget;

    if (clickedButton === defaultButton) {
      activeFilter = Filter.DEFAULT;
    } else if (clickedButton === randomButton) {
      activeFilter = Filter.RANDOM;
    } else if (clickedButton === discussedButton) {
      activeFilter = Filter.DISCUSSED;
    }

    filterButtons.forEach((button) => {
      button.classList.toggle('img-filters__button--active', button === clickedButton);
    });

    updatePhotos();
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', onButtonClick);
  });
};

export { initFilters, showFilters };
