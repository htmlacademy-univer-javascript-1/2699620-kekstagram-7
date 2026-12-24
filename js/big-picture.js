const bigPicture = document.querySelector('.big-picture');
const bigPictureImg = bigPicture.querySelector('.big-picture__img img');
const likesCount = bigPicture.querySelector('.likes-count');
const commentsCount = bigPicture.querySelector('.comments-count');
const socialComments = bigPicture.querySelector('.social__comments');
const socialCaption = bigPicture.querySelector('.social__caption');
const socialCommentCount = bigPicture.querySelector('.social__comment-count');
const commentsLoader = bigPicture.querySelector('.comments-loader');
const closeButton = bigPicture.querySelector('.big-picture__cancel');

const COMMENTS_STEP = 5;
const AVATAR_SIZE = 35;

let currentComments = [];
let shownCommentsCount = 0;
let bigPictureEventController;

const updateCommentsCounter = () => {
  socialCommentCount.firstChild.textContent = `${shownCommentsCount} из `;
  commentsCount.textContent = currentComments.length;
};

const createCommentElement = (comment) => {
  const commentElement = document.createElement('li');
  commentElement.classList.add('social__comment');

  const avatar = document.createElement('img');
  avatar.classList.add('social__picture');
  avatar.src = comment.avatar;
  avatar.alt = comment.name;
  avatar.width = AVATAR_SIZE;
  avatar.height = AVATAR_SIZE;

  const text = document.createElement('p');
  text.classList.add('social__text');
  text.textContent = comment.message;

  commentElement.appendChild(avatar);
  commentElement.appendChild(text);

  return commentElement;
};

const renderNextComments = () => {
  const fragment = document.createDocumentFragment();
  const nextComments = currentComments.slice(shownCommentsCount, shownCommentsCount + COMMENTS_STEP);
  nextComments.forEach((comment) => {
    fragment.appendChild(createCommentElement(comment));
  });

  socialComments.appendChild(fragment);
  shownCommentsCount += nextComments.length;
  updateCommentsCounter();
  if (shownCommentsCount >= currentComments.length) {
    commentsLoader.classList.add('hidden');
  }
};

const closeBigPicture = () => {
  bigPicture.classList.add('hidden');
  document.body.classList.remove('modal-open');
  if (bigPictureEventController) {
    bigPictureEventController.abort();
    bigPictureEventController = undefined;
  }
};

const onCloseButtonClick = () => closeBigPicture();

const onCommentsLoaderClick = () => renderNextComments();

const onEscKeyDown = (evt) => {
  if (evt.key === 'Escape') {
    evt.preventDefault();
    closeBigPicture();
  }
};

const showBigPicture = (photo) => {
  bigPictureImg.src = photo.url;
  bigPictureImg.alt = photo.description;
  likesCount.textContent = photo.likes;
  socialCaption.textContent = photo.description;
  currentComments = photo.comments;
  shownCommentsCount = 0;
  socialComments.replaceChildren();
  renderNextComments();
  socialCommentCount.classList.remove('hidden');
  commentsLoader.classList.toggle('hidden', currentComments.length <= COMMENTS_STEP);

  bigPicture.classList.remove('hidden');
  document.body.classList.add('modal-open');
  bigPictureEventController = new AbortController();
  const eventOptions = { signal: bigPictureEventController.signal };
  closeButton.addEventListener('click', onCloseButtonClick, eventOptions);
  commentsLoader.addEventListener('click', onCommentsLoaderClick, eventOptions);
  document.addEventListener('keydown', onEscKeyDown, eventOptions);
};

export { showBigPicture };
