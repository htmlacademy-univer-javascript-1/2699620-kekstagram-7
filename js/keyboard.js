const closeOnEscape = (evt, closeCallback) => {
  if (evt.key === 'Escape') {
    evt.preventDefault();
    closeCallback();
  }
};

export { closeOnEscape };
