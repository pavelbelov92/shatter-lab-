---
name: radical-directions
description: 28.11.2026 четыре радикальных визуальных мира Sing It Home (A Night Print, B Elastic, C Light Room, D Musica); Павел выбрал B Elastic; выложен на живой сайт 28.11 (PR #2, squash 0407520)
metadata:
  type: project
---
28.11 вечером Павел попросил «с нуля радикально, супер эстетично, ярко, без ИИ-шаблонов» (после того как v2 уже выложен, см. [[visual-system-v2]]).
Страница: https://claude.ai/artifact/MUAGoqDx2ieWhRSTUQgact (исходник /mnt/project-files/sing-it-home/radical-directions.html). Павел выбрал B Elastic («Elastic этот классный»). 28.11 перенесено в игру: PR #2 https://github.com/pavelbelov92/shatter-lab-/pull/2 (тесты как у main). Павел сказал «Да, выкладывай»; 28.11 23:25 UTC выложено (squash 0407520).
- A Night Print: ризограф-афиша, розовая+синяя краски; обрыв = розовый слой исчезает, попадание = голос «допечатывает» с перекосом. Alfa Slab One + Courier Prime.
- B Elastic (РЕКОМЕНДОВАН): переменный шрифт Roboto Flex; обрыв = белый экран, буквы-нитки; голос раздувает слово (толщина/ширина от голоса); попадание = цвет + слово на всю ширину; итог = 5 слов той толщины, что дал голос.
- C Light Room: световые комнаты (Таррелл, Элиассон), обрыв = белая комната, попадание = цвет мягко заливает из точки голоса. Hanken Grotesk.
- D Musica: швейцарская геометрия (Мюллер-Брокманн), ноты = круги на сетке, попадание = красный круг + кольца. Inter Tight.
29.11 00:15 UTC разбор живой сборки (6e06a44), снимки в /mnt/project-files/sing-it-home/audit-1129/. 5 правок, ждут «да» Павла: 1) #s-play высотой 528px, внизу чёрная пустота (position:relative перебивает .scr absolute); 2) линия мелодии наезжает на слово и вердикт; 3) слово попадания обрезано справа; 4) кнопка Make a 6-second clip невидима (текст --on на фоне ink); 5) Don't sing yet / Listening… остались старыми бледными рамками, сигнал «пой» слабый.
29.11: 5 правок в PR #5 (ждут «да» Павла на выкладку). Демо для чата с кнопками Hit/So close/Miss вместо микрофона: https://claude.ai/artifact/WLgkt3HkkRJcXstQgVvrLA (сборка: скрипт mkdemo.py, не сохранился, вставлял фальшивый getUserMedia-осциллятор и расширяет window.__sih на target/tolv; исходник /mnt/project-files/sing-it-home/play-demo/). Павел любит смотреть результат прямо в чате, кликабельно и с анимацией, а не ссылкой на сайт.
29.11 00:35: Павел указал, что в игре остались линия мелодии и лишние подписи, а в макете Elastic их не было. Убрал линию (svg.wave скрыт), обложку и подписи; оставил одну моно-строку «песня · жанр» и полосу голоса (#vmeter). Коммит 97d5eb9 в PR #5. **Правило:** Elastic = только типографика и цвет, без линии мелодии.
29.11 00:45: Павел спросил про цвета, я посоветовал B (свой цвет у каждой песни): SONGC в src/app.js. Neon Mile #2f2bff, Paper Lanterns #c8f542, Late Bloom #ff7ac0, Dust Road Radio #ffb020, Hold the Night #ff5a36, Static Hearts #00c2a8, Slow Motion #b9a6ff, Gold Line #ffd60a, Front Porch #8fd3ff, Amplifier #e8202a, финал #5b1fd1. Варианты: https://claude.ai/artifact/PuGsYudATWQWoLfE1vqH6g. Павел сказал «Да»; 29.11 00:50 UTC выложено на живой сайт (PR #5, squash 17b1337).
