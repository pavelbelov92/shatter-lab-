# Глубокий рыночный разбор для «Sing It Home» (Apify + US App Store + Reddit)

**Дата сбора данных:** 29 ноября 2026 года  
**Рынок:** США  
**Цель:** Проверить, какие механики, крючки, рекламные офферы и формулировки болей реально работают в TikTok, Meta Ad Library, US App Store и Reddit — чтобы превратить это в готовый рост, сценарии роликов и копирайтинг для **Sing It Home**.

---

## Источники данных и фактический расход бюджета Apify

Сбор проведён с жёстким лимитом расхода через `maxTotalChargeUsd`. По итогам живой проверки `/v2/users/me/limits` общее списание по счёту Apify (лимит Starter `$30.00/мес`) выросло с `$22.5907` до `$24.6955` — **итого потрачено `$2.1048`** (остаток лимита: `$5.3045`).

| Источник / Задача | Актор / Метод | Собрано записей | Факт. расход | Файл с сырыми данными |
|---|---|---:|---:|---|
| TikTok-профили конкурентов (`pitchmasterapp`, `hellosimply` и др.) | `clockworks~tiktok-scraper` | 24 видео | `$0.0730` | `apify_data/tiktok_profiles.json` |
| TikTok-поиск по виральным форматам (`perfect pitch challenge`, `finish the lyric singing`, `am i tone deaf singing`, `sing in tune app`) | `clockworks~tiktok-scraper` | 72 видео | `$0.2170` | `apify_data/tiktok_search.json` |
| TikTok-поиск по `Sine` и `MyTone` (`learnsine`, `sine ear training`, `mytone app`) | `clockworks~tiktok-scraper` | 45 видео | `$0.1210` | `apify_data/tiktok_sine_mytone.json` |
| Комментарии под топ-6 виральных видео TikTok (по 25 на ролик) | `clockworks~tiktok-comments-scraper` | 150 комментариев | `$0.0860` | `apify_data/tiktok_comments.json` |
| Meta Ad Library (активная реклама в США: `Simply Sing`, `Vocal Image`, `Singing Carrots`, `Yousician`, `Trill`) | `apify~facebook-ads-scraper` | 62 блока / 60 объявлений | `$0.3100` | `apify_data/meta_ads.json` |
| Reddit Voice-of-Customer (5 поисковых запросов по болям и приложениям) | `fatihtahta~reddit-scraper-search-fast` | 505 записей (60 постов + 445 комм.) | `$0.6992` | `apify_data/reddit_voc.json` |
| Отзывы US App Store по 7 приложениям (до 200+ свежих на топ-приложение) | `thewolves~appstore-reviews-scraper` | 1 400 отзывов | `$0.1400` | `apify_data/appstore_reviews_apify.json` |
| Резервная выгрузка RSS US App Store (`Nail the Pitch`, `Vocalista`) | Бесплатный iTunes RSS | 113 отзывов | `$0.0000` | `apify_data/appstore_reviews.json` |

*(Примечание: сумма по завершённым прогонам — `$1.6462`; разница до итогового биллинга `$2.1048` включает служебные события запуска и финализацию биллинга платформы Apify. Сырые JSON-выгрузки хранятся локально и не включены в публичный репозиторий.)*

---

## Раздел 1. TikTok-разбор: что реально собирает миллионы и как заходят конкуренты

### 1.1. Сводка по профилям приложений-конкурентов

Из 5 проверенных профилей системный TikTok-канал есть у трёх заметных игроков:

| Аккаунт | Приложение | Роликов в выборке | Суммарно просмотров | Медиана просмотров | Максимум просмотров | Медиана длительности | Лайки / Просмотры | Шеры / Просмотры |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **`@mytone.app`** | MyTone (AI vocal/speech coach) | 20 | 11 359 938 | 163 550 | 4 700 000 | 43.0 с | 9.04% | 0.19% |
| **`@pitchmasterapp`** | Pitch Master (Ear Training) | 20 | 7 178 600 | 194 000 | 2 000 000 | 18.0 с | 5.66% | 0.22% |
| **`@learn.sine`** | Sine: Ear Training Games | 10 | 3 464 600 | **233 550** | 965 000 | 53.0 с | 5.93% | **0.28%** |

**Три ключевых вывода по этим цифрам:**
1. **`@learn.sine` — самый эффективный по медиане (`233,5K` просмотров) и шерингу (`0.28%`).** У них нет случайных проходных клипов: ролики длятся **53–63 секунды**, сделаны как мини-сюжеты с героями-персонажами (*«Только одна труба годится для короля — угадай, кто поёт не в ноту»*, *«Кого выкидываем с корабля»*). В комментариях зрители спорят, считают баллы и просят продолжение.
2. **`@pitchmasterapp` — конвейер коротких 18-секундных квизов.** Стабильная длительность **18 секунд**, простой тест на 3–4 ноты и провокация в стиле *«How many did you get?»*. Видео отлично крутятся (до `2,0M` просмотров), но в отзывах App Store приводят в бешенство из-за несоответствия ожиданиям и жёсткого недельного пейволла `$6.99/нед`.
3. **`@mytone.app` — идеальный пример «вирального хука без удержания в продукте».** Они выбили **4,7M** и **3,0M** просмотров ровно на той фразе, которую мы обсуждали ранее: ***«Are You Tone Deaf? Train your voice with real-time AI feedback»*** (`9.04%` лайков!). Но в US App Store у `MyTone` всего `35` оценок (`4.31★`), а внутри отзывах люди обсуждают анализ речи/подкастов, а не пение. То есть сам **хук «Проверь, есть ли у тебя слух» в TikTok работает на миллионы**, но нужен продукт, который не обманывает ожидание после клика.

### 1.2. Что залетает в широком поиске TikTok (не-брендовые ролики)

- **Хоровые и групповые челленджи (`222,8M` просмотров):** [`@ashbyleecasto`](https://www.tiktok.com/@ashbyleecasto/video/7419049759920459050) — школьный хор делает Pitch Challenge; **`12,7M` просмотров:** [`@eggnog_91`](https://www.tiktok.com/@eggnog_91/video/7568340457416101134) — мемная озвучка *Perfect Pitch Challenge*; **`2,0M` просмотров:** [`@lighthauz`](https://www.tiktok.com/@lighthauz/video/7427243897971166470) — *Do Re Mi Filter*.
- **«Допой строчку» (`Finish the Lyric`):** [`@wearemvx`](https://www.tiktok.com/@wearemvx/video/7672390771349277984) (`27,6M`), [`@pandaboi.com`](https://www.tiktok.com/@pandaboi.com/video/7037453612586405125) (`27,5M`), [`@thatsbette`](https://www.tiktok.com/@thatsbette/video/7696613615398423816) (`9,2M`, бабушка неожиданно идеально допевает строчку — `179K` лайков у топ-комментария про восторг от неожиданного попадания!), [`@onairmyles`](https://www.tiktok.com/@onairmyles/video/7688168162654735638) (`5,9M` и `4,0M`).
- **Разрушение мифа об амузии (`2,5M` просмотров):** [`@playfulvoicestudios`](https://www.tiktok.com/@playfulvoicestudios/video/7621935381365361941) — *«99.9% OF YOU ARE NOT TONE-DEAF»*. Комментарии под этим роликом (с `6 954` и `805` лайками) подтверждают главный инсайт нашей целевой аудитории:
  - *«Do I sing no, did I attempt this at 10pm laying in my bed doom scrolling, yes.»* (`6 954` лайков!)
  - *«The amount of times my music teacher called me tone deaf when im sure it was just this when i was younger 😭»* (`805` лайков!)

### 1.3. 5 готовых сценариев первых 3 секунд для роликов «Sing It Home»

1. **«Анти-амузия в кровати в 10 вечера» (под формат 4,7M / 2,5M):**
   - Хук (0–2 сек): текст на экране *"98% of people who think they can't sing aren't tone deaf — prove it in 5 seconds."*
   - Действие: играет *Singin' in the Rain* или *Happy Birthday*, певец резко обрывается, экран становится серым с крупным словом `DEAR` → человек тихо мычит (или поёт вполголоса) → экран заливается розовым, влетает живая группа и реверб.
2. **«Та самая проклятая нота в Happy Birthday» (узнаваемость за 0,5 сек):**
   - Хук: *"Everyone bombs THIS note at birthday parties. Don't look at a pitch bar — just finish it."*
   - Действие: первый дубль — честный промах со скретчем пластинки и сравнением «твоя нота vs. песня»; второй дубль — чистое попадание и взрыв цвета.
3. **«Подхвати за мной» (живая дуэль пары/друзей — по аналогии с 9,2M-роликами *Finish the Lyric*):**
   - Хук: *"My boyfriend swears he only sounds bad because there's no singer…"*
   - Действие: первый поёт начало или слушает певца, передаёт телефон второму на сером экране. Смешная реакция в момент вступления группы или скретча.
4. **«Кнопка тишины» (снятие страха петь вслух):**
   - Хук: *"Too embarrassed to sing in your apartment? Just hum with your mouth closed."*
   - Действие: человек тихо мычит с закрытым ртом на сером экране — и приложение засчитывает `GOLD` и врубает полную группу.
5. **«Как на настоящей записи» (демонстрация награды):**
   - Хук: *"I thought I had zero pitch — then the band kicked in."*
   - Показ функции *Your best moment*: 3 секунды до обрыва → твой сухой голос → мгновенное вступление баса, барабанов и хора в такт.

---

## Раздел 2. Активная реклама конкурентов (Meta Ad Library US)

Спарсено 60 активных рекламных объявлений в США (на `2026-11-29`). Самые ценные — **долгоиграющие креативы**, которые крутятся месяцами (значит, реально окупают трафик), и свежие тесты новичков.

| Рекламодатель | Активных объявлений в выборке | Макс. срок открутки | Главный формат и оффер | Точные формулировки (копирайтинг) |
|---|---|---|---|---|
| **`Simply Sing`** | 6 | **276 дней** (с `2026-02-26`) | DCO (динамические карточки), CTA `Download` | *"Sing Like You Always Wanted 🎤: Simply Sing recognizes your vocal range 🎵 and makes it fun and easy to sing 🤘"* |
| **`Vocal Image App`** | 17 | **200 дней** (с `2026-05-13`) | Короткие видео с тестом, CTA `Learn more` | Долгожитель (200 дней): *"🤔 How rare is your voice type?"* / *"Take the test 👉"*. Свежие тесты (54 дн.): *"Your brain freezes when people are watching"*, *"Confidence isn't loud — it's controlled"*. |
| **`Singing Carrots`** | 7 | 12 дней (с `2026-11-17`) | Статичная картинка, **$5 трипваер без подписки**, CTA `See details` | **Золотые формулировки боли:** *"You've wanted to sing for years. You just didn't want anyone to hear you learn."*; *"You don't need a good voice to start. You need a room to yourself."*; *"For people who haven't sung in front of anyone in years."* + **оффер: *"$5. One payment, never renews."*** |

**Что важно забрать из Meta Ad Library для *Sing It Home*:**
1. **Идея `Singing Carrots` — точное попадание в психологию нашей аудитории.** Они прямо продают **отсутствие стыда и отсутствие подписки**: *«Тебе не нужен хороший голос для старта — тебе нужна комната, где тебя никто не слышит»* и *«Разовый платёж, никогда не продлевается»*. Это 1-в-1 ложится в позиционирование *Sing It Home* (мычание дома + разовая покупка `$9.99–$12.99`).
2. **`Vocal Image` 200 дней подряд крутит квиз-крючок *«Насколько редкий у тебя голос?»*.** Простая интрига-самопроверка перед переходом в продукт окупается дольше всего. У *Sing It Home* эту роль бесплатно выполняет *Daily Drop* и 1-й раунд веб-теста с мгновенным вступлением без скучной анкеты.

---

## Раздел 3. Массовый анализ отзывов US App Store (`1 400` отзывов)

Сравнение 7 приложений по реальным письменным отзывам в US App Store (через `thewolves~appstore-reviews-scraper` на `2026-11-29`).  
*(Важно: в RSS/выгрузках письменных отзывов люди пишут негатив чаще, чем просто ставят 5 звёзд без текста, поэтому доля `<=3★` среди текстовых отзывов всегда ниже общего рейтинга — но сравнение приложений между собой показывает пропасть в удовлетворённости.)*

| Приложение | Собрано отзывов | Средний балл в выборке | Доля `<=3★` | Упоминаний пейволла/триала | Пейволл среди `<=3★` | Упоминаний микрофона/детектора | Похвала «весело / помогает» |
|---|---:|---:|---:|---:|---:|---:|---:|
| **`Sine: Ear Training Games`** | 68 | **4.71★** | **4.4%** (3/68) | 25.0% | 33.3% (1/3) | 22.1% (0 негативных!) | **79.4%** |
| **`MyTone`** | 4 | 4.00★ | 25.0% (1/4) | 0.0% | 0.0% | 50.0% | 25.0% |
| **`Nail the Pitch`** | 63 | 3.13★ | 50.8% (32/63) | 23.8% | 28.1% | 30.2% | 30.2% |
| **`Vocalista`** | 84 | 3.05★ | 57.1% (48/84) | 31.0% | 43.8% | **31.0%** (`41.7%` в `<=3★`) | 54.8% |
| **`Pitch Master`** | 44 | 2.82★ | 61.4% (27/44) | 43.2% | **63.0%** | 29.5% | 45.5% |
| **`Simply Sing`** | **1 070** | **2.56★** | **66.5%** (712/1070) | **59.3%** | **74.9%** | 2.0% | 38.3% |
| **`Trill`** | 67 | **2.01★** | **82.1%** (55/67) | 38.8% | **47.3%** | 20.9% | 25.4% |

### Главные выводы по таблице отзывов

1. **Почему у `Simply Sing`, `Trill` и `Pitch Master` 61–82% негатива среди отзывов:**
   - В `Simply Sing` **3 из 4 плохих отзывов (`74.9%`)** — это ярость из-за того, что после прохождения теста/онбординга нельзя спеть **ни одной песни без карты**:
     > *«I got super excited to try it out... You have to pay. For every. Single. Song.»* (1★, `2026-11-28`)  
     > *«when I tried to sing a song, it said you have to do a seven day free trial»* (1★, `2026-11-28`)
   - В `Pitch Master` **63% плохих отзывов** — про недельный тариф `$6.99/нед` и экран без кнопки «Закрыть»:
     > *«There's no X button to get out of subscription tactics, 0 stars»* (1★, `2026-11-19`)  
     > *«6.99 a WEEK???»* (2★, `2026-11-10`)
   - В `Trill` бьют по «тихому» автосписанию годовой подписки без уведомления:
     > *«it will not remind you when your trial is up it will just charge you for a year»* (2★, `2026-11-22`)

2. **В чём реальный секрет успеха `Sine` (`4.71★` в отзывах, всего `4.4%` негатива):**
   - Дело не только в графике: **`79.4%` всех отзывов хвалят фан, игры и реальную пользу**, причём **бесплатная часть воспринимается как щедрая и честная**:
     > *«Despite it having a premium subscription, you can access so much without it, and it's clearly a labor of love from the creators.»* (5★, `2026-11-26`)
     > *«This app has helped me hear my notes better... Pretty good options if not paying anything.»* (5★)
   - **Урок для *Sing It Home*:** бесплатный слой («Гараж» + ежедневный `Daily Drop` + дуэли) **нельзя зажимать до 2 минут**. Пользователь должен почувствовать честную ценность до того, как увидит пейволл — и обязательно видеть чёткий крестик закрытия.

3. **Технические жалобы у `Vocalista` (`41.7%` негатива упоминают звук/оценку) и `Nail the Pitch`:**
   - В `Vocalista` классический вокалист жалуется на неточность распознавания нот, а новичок обижается на холодный тон оценки: *«They said I was quite off key which sounded kinda mean»* (3★, `2026-11-07`).
   - В `Nail the Pitch` — классические октавные ошибки (`C3` путается с `C5`: *«plays a C3 the app thinks that it's a C5»*, 2★, `2026-06-22`). В *Sing It Home* октавные сбои сведены к минимуму, а сдержанно-тёплая подача («So close — just a hair low») важна не меньше алгоритма.

---

## Раздел 4. Живой язык аудитории (Reddit VoC — `505` записей)

Анализ 60 тредов и 445 комментариев (в основном `r/singing` — 222 записи, `r/eartraining` — 50, `r/Music` — 25, `r/ratemysinging` — 19) даёт точные фразы, которыми люди описывают нашу проблему в 2026 году:

1. **Проблема «пою только вместе с записью, а без неё — ужасно» (прямое подтверждение ядра `The Drop`):**
   - `r/singing` ([пост](https://www.reddit.com/r/singing/comments/1xwlaxo/cant_sing_without_a_song_playing_in_background/)):  
     > *«When i sing along to a song i sound not good but decent. But when i try to sing the same song to record myself it sounds like straight ass, the pitch is unpredictable, tempo and timing are off.»*
   - Объяснение из топ-комментария (`31` апвоут):  
     > *«Hearing the artist's vocals also distracts from hearing your own voice objectively... You are using the song to remind yourself and adjust your mistakes as you hear the correct pitch / timing.»*
   - **Как использовать:** это готовый первый экран для лендинга и TikTok (*«Sound okay singing along, awful when the singer stops? That's because the track is carrying you — train the exact moment it cuts out.»*).

2. **Травма детства «мне говорили, что у меня нет слуха»:**
   - `r/Music` (топ-комментарий, `28` апвоутов):  
     > *«I've been told all my life that I'm "tone deaf," that I can't sing... My spouse has told me this repeatedly and it hurts.»*
   - `r/ratemysinging` ([пост](https://www.reddit.com/r/ratemysinging/comments/1v671wp/mom_always_told_me_im_tone_deaf_and_singing/)):  
     > *«I grew up always being told to shut up because I am tone deaf and sound like a dying cat... I tried so many tests for tone deafness and I always pass them so that's why I am confused.»*
   - **Как использовать:** люди уже проходили тесты на прослушивание и знают, что «не глухие», но всё равно не попадают голосом. Не продавайте «очередной тест на амузию» — продавайте **тренировку перехода от слуха к голосу**.

3. **Страх петь вслух при других людях и отвращение к записи своего голоса:**
   - `r/musicians` (`213` апвоутов, [пост](https://www.reddit.com/r/musicians/comments/1sk0kr2/anyone_else_embarrassed_to_singrecord_your_music/)):  
     > *«I feel really embarrassed to sing in my house when anyone else is there. Even though the studio is in the basement you can hear everything.»*
   - `r/singing` (`89` апвоутов, [пост](https://www.reddit.com/r/singing/comments/1rkll0i/why_listening_to_recording_of_your_singing_sounds/)):  
     > *«I will give my best... then when you listen to the recording man u just wanna punch the wall in embarrassment»*
   - **Как использовать:**
     - Во-первых, опция **«можно просто тихо мычать»** (`Humming counts`) — критически важна, она буквально снимает этот барьер.
     - Во-вторых, воспроизведение своей ноты в *Sing It Home* лучше по умолчанию подавать **внутри тёплого аккорда группы с лёгким ревербом** (а сухое сравнение показывать мягко только при промахе), чтобы не вызывать эффект «ударю стену от стыда за свой сухой голос».

4. **Усталость от подписок на простые утилиты:**
   - `r/Singinglesson` ([пост](https://www.reddit.com/r/Singinglesson/comments/1usj7mk/i_always_wanted_a_deadsimple_app_to_practice/)):  
     > *«Every app I tried was either buried under subscriptions and signup walls, or packed with fluff.»*
   - `r/singing` ([пост](https://www.reddit.com/r/singing/comments/1y0qwr4/why_is_simply_sing_songs_behind_a_paywall/)):  
     > *«I need to sing Amazing Grace for accuracy... just to find out every song is behind a paywall??»*

---

## Раздел 5. Что ещё можно прогнать позже (если понадобится) и финальные выводы

Сейчас в бюджете Apify ещё осталось **`$5.30`**, но тратить их прямо сейчас не нужно — все ключевые рыночные гипотезы уже подтверждены. Что может пригодиться **после запуска первых роликов**:
1. **Apify TikTok Creative Center / Hashtag monitor (`~$0.20` за прогон):** снять метрики первых роликов конкурентов через 2–4 недели и посмотреть, какие свежие форматы набрали больше всего репостов.
2. **Apify Google Play Scraper (`~$0.20`):** при выходе на Android выгрузить свежие жалобы по конкретным моделям телефонов и задержкам аудио.
3. **То, чего нет в Apify (брать только при масштабировании):** объёмы поиска в Google (Ahrefs/Semrush/Google Ads) и точная выручка приложений в США (Sensor Tower / AppMagic / Astro для ASO).

### Главная выжимка для «Sing It Home» по итогам Apify-анализа
1. **Боль на 100% реальна и подтверждена деньгами и лайками:** *«пою под запись нормально, без неё разваливаюсь»* + *«стыдно петь, когда кто-то дома»* + *«достали подписки, где нельзя даже попробовать»*.
2. **В TikTok работает и связка «Are You Tone Deaf?» (`@mytone.app` — 4,7M), и «Finish the Lyric» (`9M–27M`), и игровые серии (`@learn.sine` — медиана 233K).** У *Sing It Home* есть шанс соединить эти форматы в одном коротком ролике.
3. **Нельзя повторять ошибку `Simply Sing` (`66.5% <=3★`) и `Pitch Master` (`61.4% <=3★`):** бесплатная часть должна давать реальный кайф («весь Гараж» + ежедневный `Daily Drop` + дуэль), а пейволл — быть честным и без недельных ловушек (разовая покупка `$9.99–$12.99` или ясный выбор с годовой).
4. **Прямо в тексты лендинга и роликов забрать формулировки аудитории:** про «пение с закрытым ртом в квартире» (как тест `Singing Carrots` в Meta Ads), «в 10 вечера в кровати» (топ-коммент TikTok) и «момент, когда музыка обрывается и остаёшься один» (боли `r/singing`).
