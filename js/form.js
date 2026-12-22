import { resetImageEditing } from './image-editing.js';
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

const FILE_TYPES = ['jpg', 'jpeg', 'png'];
let previewUrl;

const showMessage = (templateId) => {
  const template = document.querySelector(templateId).content;
  const message = template.cloneNode(true);
  const messageElement = message.querySelector('section');
  const closeButton = message.querySelector('button');

  const closeMessage = () => {
    messageElement.remove();
    document.removeEventListener('keydown', onMessageEscKeyDown);
  };

  function onMessageEscKeyDown(evt) {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      evt.stopPropagation();
      closeMessage();
    }
  }

  closeButton.addEventListener('click', closeMessage);
  messageElement.addEventListener('click', (evt) => {
    if (evt.target === messageElement) {
      closeMessage();
    }
  });
  document.addEventListener('keydown', onMessageEscKeyDown);
  document.body.append(message);
};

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
  previewImage.src = 'img/upload-default-image.jpg';
  effectPreviews.forEach((preview) => preview.style.removeProperty('background-image'));
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl);
    previewUrl = undefined;
  }
  document.removeEventListener('keydown', onEscKeyDown);
};

const openForm = () => {
  resetImageEditing();
  const [file] = uploadInput.files;
  if (file) {
    const fileName = file.name.toLowerCase();
    const matches = FILE_TYPES.some((type) => fileName.endsWith(`.${type}`));
    if (!matches) {
      return;
    }
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    previewUrl = URL.createObjectURL(file);
    previewImage.src = previewUrl;
    effectPreviews.forEach((preview) => {
      preview.style.backgroundImage = `url("${previewUrl}")`;
    });
  }
  uploadOverlay.classList.remove('hidden');
  document.body.classList.add('modal-open');
  document.addEventListener('keydown', onEscKeyDown);
};

function onEscKeyDown(evt) {
  if (evt.key === 'Escape') {
    if (document.querySelector('.success, .error')) {
      return;
    }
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
});

export { openForm, closeForm };
