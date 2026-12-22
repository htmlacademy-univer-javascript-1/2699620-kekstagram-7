const BASE_URL = 'https://29.javascript.htmlacademy.pro/kekstagram';

const getData = () => fetch(`${BASE_URL}/data`)
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Ошибка загрузки данных: ${response.status}`);
    }
    return response.json();
  });

const sendData = (body) => fetch(BASE_URL, {
  method: 'POST',
  body,
})
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Ошибка отправки данных: ${response.status}`);
    }
  });

export { getData, sendData };
