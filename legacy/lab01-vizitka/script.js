// Практика 3–4: кнопка, счётчик кликов, смена темы, приветствие из формы
const title = document.querySelector('#title');
const greetBtn = document.querySelector('#greetBtn');
const themeBtn = document.querySelector('#themeBtn');
const form = document.querySelector('#nameForm');
const nameInput = document.querySelector('#nameInput');
const greeting = document.querySelector('#greeting');

let clicks = 0;

function greet(name) {
  if (name === '') {
    return 'Привет, гость!';
  }
  return 'Привет, ' + name + '!';
}

greetBtn.addEventListener('click', function () {
  clicks = clicks + 1;
  greetBtn.textContent = 'Нажми меня (' + clicks + ')';
  title.textContent = 'Кнопка нажата!';
  title.style.color = 'orange';
});

themeBtn.addEventListener('click', function () {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  themeBtn.textContent = isDark ? '☀️ Светлая тема' : '🌙 Тёмная тема';
});

form.addEventListener('submit', function (e) {
  e.preventDefault();
  greeting.textContent = greet(nameInput.value.trim());
  form.reset();
});
