import { renderThumbnails } from './render.js';
import { getData } from './api.js';
import './form.js';

const showLoadingError = () => {
  const errorElement = document.createElement('div');
  errorElement.classList.add('data-loading-error');
  errorElement.textContent = 'Не удалось загрузить фотографии. Попробуйте обновить страницу';
  errorElement.style.cssText = 'position:fixed;z-index:100;top:20px;left:50%;transform:translateX(-50%);padding:12px 20px;background:#ff4e4e;color:#fff;text-align:center;';
  document.body.append(errorElement);
};

getData()
  .then((photos) => {
    renderThumbnails(photos);
  })
  .catch(() => {
    showLoadingError();
  });
