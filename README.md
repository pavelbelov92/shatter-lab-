# Shatter mic test

Тестовая страница: бокал звенит нотой, человек поёт ту же ноту (в любой октаве), телефон показывает, что слышит.

- index.html — страница целиком
- detector.js — логика распознавания (YIN), то же, что внутри страницы
- test.js — проверка на синтетических звуках: `node test.js`

## The Drop

- drop/index.html — прототип «допой конец фразы сам»: https://pavelbelov92.github.io/shatter-lab-/drop/
- drop/engine.js — разбор нот и оценка (то же, что внутри страницы), проверка: `node drop/test.js`
