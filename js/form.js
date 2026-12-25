import { initImageEditing, destroyImageEditing, resetImageEditing } from './image-editing.js';
import { sendData } from './api.js';
import { closeOnEscape } from './keyboard.js';

const MAX_DESCRIPTION_LENGTH = 140;
const MAX_HASHTAGS_COUNT = 5;
const MIN_HASHTAG_LENGTH = 2;
const MAX_HASHTAG_LENGTH = 20;
const HASHTAG_REGEX = /^#[a-zа-яё0-9]+$/i;

const uploadFormElement = document.querySelector('.img-upload__form');
const uploadInputElement = document.querySelector('.img-upload__input');
const uploadOverlayElement = document.querySelector('.img-upload__overlay');
const cancelButtonElement = document.querySelector('.img-upload__cancel');
const hashtagsInputElement = document.querySelector('.text__hashtags');
const descriptionInputElement = document.querySelector('.text__description');
const submitButtonElement = document.querySelector('.img-upload__submit');
const previewImageElement = document.querySelector('.img-upload__preview img');
const effectPreviewElements = document.querySelectorAll('.effects__preview');

let previewUrl;
let formEventController;

const showMessage = (templateId) => {
  const templateElement = document.querySelector(templateId).content;
  const message = templateElement.cloneNode(true);
  const messageElement = message.querySelector('section');
  const closeButtonElement = message.querySelector('button');
  const messageEventController = new AbortController();

  const closeMessage = () => {
    messageElement.remove();
    messageEventController.abort();
  };

  const onMessageEscKeyDown = (evt) => {
    closeOnEscape(evt, () => {
      evt.stopPropagation();
      closeMessage();
    });
  };

  closeButtonElement.addEventListener('click', closeMessage, { signal: messageEventController.signal });
  messageElement.addEventListener('click', (evt) => {
    if (evt.target === messageElement) {
      closeMessage();
    }
  }, { signal: messageEventController.signal });
  document.addEventListener('keydown', onMessageEscKeyDown, { signal: messageEventController.signal });
  document.body.appendChild(message);
};

const pristine = new Pristine(uploadFormElement, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
});

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const validateHashtagsFormat = (value) =>
  getHashtags(value).every((hashtag) =>
    HASHTAG_REGEX.test(hashtag) &&
    hashtag.length >= MIN_HASHTAG_LENGTH &&
    hashtag.length <= MAX_HASHTAG_LENGTH
  );

const validateHashtagsCount = (value) => getHashtags(value).length <= MAX_HASHTAGS_COUNT;

const validateHashtagsUniqueness = (value) => {
  const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());
  return new Set(hashtags).size === hashtags.length;
};

const validateDescription = (value) => value.length <= MAX_DESCRIPTION_LENGTH;

pristine.addValidator(hashtagsInputElement, validateHashtagsFormat, `Хэштег должен начинаться с # и содержать от ${MIN_HASHTAG_LENGTH} до ${MAX_HASHTAG_LENGTH} символов: только буквы и цифры.`);
pristine.addValidator(hashtagsInputElement, validateHashtagsCount, 'Нельзя указать больше пяти хэштегов.');
pristine.addValidator(hashtagsInputElement, validateHashtagsUniqueness, 'Один и тот же хэштег нельзя использовать дважды.');
pristine.addValidator(descriptionInputElement, validateDescription, `Комментарий не должен превышать ${MAX_DESCRIPTION_LENGTH} символов.`);

const closeForm = () => {
  uploadOverlayElement.classList.add('hidden');
  document.body.classList.remove('modal-open');
  uploadFormElement.reset();
  resetImageEditing();
  destroyImageEditing();
  pristine.reset();
  uploadInputElement.value = '';
  previewImageElement.src = 'img/upload-default-image.jpg';
  effectPreviewElements.forEach((preview) => preview.style.removeProperty('background-image'));
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = undefined;
  }
  if (formEventController) {
    formEventController.abort();
    formEventController = undefined;
  }
};

const onEscKeyDown = (evt) => {
  if (document.querySelector('.success, .error')) {
    return;
  }

  closeOnEscape(evt, closeForm);
};

const stopEscapePropagation = (evt) => {
  if (evt.key === 'Escape') {
    evt.stopPropagation();
  }
};

const onCancelButtonClick = () => closeForm();

const onFormSubmit = (evt) => {
  evt.preventDefault();
  if (!pristine.validate()) {
    return;
  }

  submitButtonElement.disabled = true;
  submitButtonElement.textContent = 'Публикуем...';

  sendData(new FormData(uploadFormElement))
    .then(() => {
      closeForm();
      showMessage('#success');
    })
    .catch(() => {
      showMessage('#error');
    })
    .finally(() => {
      submitButtonElement.disabled = false;
      submitButtonElement.textContent = 'Опубликовать';
    });
};

const openForm = () => {
  const [file] = uploadInputElement.files;
  if (!file || !file.type.startsWith('image/')) {
    return;
  }
  initImageEditing();
  resetImageEditing();
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
  previewUrl = URL.createObjectURL(file);
  previewImageElement.src = previewUrl;
  effectPreviewElements.forEach((preview) => {
    preview.style.backgroundImage = `url("${previewUrl}")`;
  });
  uploadOverlayElement.classList.remove('hidden');
  document.body.classList.add('modal-open');
  formEventController = new AbortController();
  const eventOptions = { signal: formEventController.signal };
  cancelButtonElement.addEventListener('click', onCancelButtonClick, eventOptions);
  hashtagsInputElement.addEventListener('keydown', stopEscapePropagation, eventOptions);
  descriptionInputElement.addEventListener('keydown', stopEscapePropagation, eventOptions);
  uploadFormElement.addEventListener('submit', onFormSubmit, eventOptions);
  document.addEventListener('keydown', onEscKeyDown, eventOptions);
};

uploadInputElement.addEventListener('change', () => {
  if (uploadInputElement.files.length > 0) {
    openForm();
  }
});
