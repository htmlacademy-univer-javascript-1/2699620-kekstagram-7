import { resetImageEditing } from './image-editing.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = document.querySelector('.img-upload__input');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const cancelButton = document.querySelector('.img-upload__cancel');
const hashtagsInput = document.querySelector('.text__hashtags');
const descriptionInput = document.querySelector('.text__description');

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
});

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const validateHashtagsFormat = (value) =>
  getHashtags(value).every((hashtag) => /^#[a-zа-яё0-9]{1,19}$/i.test(hashtag));

const validateHashtagsCount = (value) => getHashtags(value).length <= 5;

const validateHashtagsUniqueness = (value) => {
  const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());
  return new Set(hashtags).size === hashtags.length;
};

const validateDescription = (value) => value.length <= 140;

pristine.addValidator(hashtagsInput, validateHashtagsFormat, 'Хэштег должен начинаться с # и содержать от 2 до 20 символов: только буквы и цифры.');
pristine.addValidator(hashtagsInput, validateHashtagsCount, 'Нельзя указать больше пяти хэштегов.');
pristine.addValidator(hashtagsInput, validateHashtagsUniqueness, 'Один и тот же хэштег нельзя использовать дважды.');
pristine.addValidator(descriptionInput, validateDescription, 'Комментарий не должен превышать 140 символов.');

const closeForm = () => {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  uploadForm.reset();
  resetImageEditing();
  pristine.reset();
  uploadInput.value = '';
  document.removeEventListener('keydown', onEscKeyDown);
};

const openForm = () => {
  resetImageEditing();
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onEscKeyDown);
};

function onEscKeyDown(evt) {
  if (evt.key === 'Escape') {
    evt.preventDefault();
    closeForm();
  }
}

const stopEscapePropagation = (evt) => {
  if (evt.key === 'Escape') {
    evt.stopPropagation();
  }
};

hashtagsInput.addEventListener('keydown', stopEscapePropagation);
descriptionInput.addEventListener('keydown', stopEscapePropagation);
cancelButton.addEventListener('click', closeForm);

uploadInput.addEventListener('change', () => {
  if (uploadInput.files.length > 0) {
    openForm();
  }
});

uploadForm.addEventListener('submit', (evt) => {
  if (!pristine.validate()) {
    evt.preventDefault();
  }
});

export { openForm, closeForm };
