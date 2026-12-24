import { initImageEditing, destroyImageEditing, resetImageEditing } from './image-editing.js';
import { sendData } from './api.js';

const uploadForm = document.querySelector('.img-upload__form');
const uploadInput = document.querySelector('.img-upload__input');
const uploadOverlay = document.querySelector('.img-upload__overlay');
const cancelButton = document.querySelector('.img-upload__cancel');
const hashtagsInput = document.querySelector('.text__hashtags');
const descriptionInput = document.querySelector('.text__description');
const submitButton = document.querySelector('.img-upload__submit');
const previewImage = document.querySelector('.img-upload__preview img');
const effectPreviews = document.querySelectorAll('.effects__preview');

const MAX_DESCRIPTION_LENGTH = 140;
const MAX_HASHTAGS_COUNT = 5;
const MIN_HASHTAG_LENGTH = 2;
const MAX_HASHTAG_LENGTH = 20;

let previewUrl;
let formEventController;

const showMessage = (templateId) => {
  const template = document.querySelector(templateId).content;
  const message = template.cloneNode(true);
  const messageElement = message.querySelector('section');
  const closeButton = message.querySelector('button');
  const messageEventController = new AbortController();

  const closeMessage = () => {
    messageElement.remove();
    messageEventController.abort();
  };

  const onMessageEscKeyDown = (evt) => {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      evt.stopPropagation();
      closeMessage();
    }
  };

  closeButton.addEventListener('click', closeMessage, { signal: messageEventController.signal });
  messageElement.addEventListener('click', (evt) => {
    if (evt.target === messageElement) {
      closeMessage();
    }
  }, { signal: messageEventController.signal });
  document.addEventListener('keydown', onMessageEscKeyDown, { signal: messageEventController.signal });
  document.body.append(message);
};

const pristine = new Pristine(uploadForm, {
  classTo: 'img-upload__field-wrapper',
  errorTextParent: 'img-upload__field-wrapper',
});

const getHashtags = (value) => value.trim().split(/\s+/).filter(Boolean);

const validateHashtagsFormat = (value) =>
  getHashtags(value).every((hashtag) =>
    /^#[a-zа-яё0-9]+$/i.test(hashtag) &&
    hashtag.length >= MIN_HASHTAG_LENGTH &&
    hashtag.length <= MAX_HASHTAG_LENGTH
  );

const validateHashtagsCount = (value) => getHashtags(value).length <= MAX_HASHTAGS_COUNT;

const validateHashtagsUniqueness = (value) => {
  const hashtags = getHashtags(value).map((hashtag) => hashtag.toLowerCase());
  return new Set(hashtags).size === hashtags.length;
};

const validateDescription = (value) => value.length <= MAX_DESCRIPTION_LENGTH;

pristine.addValidator(hashtagsInput, validateHashtagsFormat, `Хэштег должен начинаться с # и содержать от ${MIN_HASHTAG_LENGTH} до ${MAX_HASHTAG_LENGTH} символов: только буквы и цифры.`);
pristine.addValidator(hashtagsInput, validateHashtagsCount, 'Нельзя указать больше пяти хэштегов.');
pristine.addValidator(hashtagsInput, validateHashtagsUniqueness, 'Один и тот же хэштег нельзя использовать дважды.');
pristine.addValidator(descriptionInput, validateDescription, `Комментарий не должен превышать ${MAX_DESCRIPTION_LENGTH} символов.`);

const closeForm = () => {
  uploadOverlay.classList.add('hidden');
  document.body.classList.remove('modal-open');
  uploadForm.reset();
  resetImageEditing();
  destroyImageEditing();
  pristine.reset();
  uploadInput.value = '';
  previewImage.src = 'img/upload-default-image.jpg';
  effectPreviews.forEach((preview) => preview.style.removeProperty('background-image'));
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
  if (evt.key === 'Escape') {
    if (document.querySelector('.success, .error')) {
      return;
    }
    evt.preventDefault();
    closeForm();
  }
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

  submitButton.disabled = true;
  submitButton.textContent = 'Публикуем...';

  sendData(new FormData(uploadForm))
    .then(() => {
      closeForm();
      showMessage('#success');
    })
    .catch(() => {
      showMessage('#error');
    })
    .finally(() => {
      submitButton.disabled = false;
      submitButton.textContent = 'Опубликовать';
    });
};

const openForm = () => {
  const [file] = uploadInput.files;
  if (!file || !file.type.startsWith('image/')) {
    return;
  }
  initImageEditing();
  resetImageEditing();
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
  }
  previewUrl = URL.createObjectURL(file);
  previewImage.src = previewUrl;
  effectPreviews.forEach((preview) => {
    preview.style.backgroundImage = `url("${previewUrl}")`;
  });
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  formEventController = new AbortController();
  const eventOptions = { signal: formEventController.signal };
  cancelButton.addEventListener('click', onCancelButtonClick, eventOptions);
  hashtagsInput.addEventListener('keydown', stopEscapePropagation, eventOptions);
  descriptionInput.addEventListener('keydown', stopEscapePropagation, eventOptions);
  uploadForm.addEventListener('submit', onFormSubmit, eventOptions);
  document.addEventListener('keydown', onEscKeyDown, eventOptions);
};

uploadInput.addEventListener('change', () => {
  if (uploadInput.files.length > 0) {
    openForm();
  }
});

export { openForm, closeForm };
