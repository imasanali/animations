# Ep 1 — текст для озвучки по персонажам

## Как записывать и называть файлы

- **Одна реплика = один файл.** Имя: `<номер>_<персонаж>.wav`, например `12_lily.wav`. Номер — это номер плана в сценарии (`ep01-the-crash.md`), по нему я ставлю звук на нужное место.
- Если в одном плане две реплики, к номеру добавлена буква: `08a_ray_thought.wav`, `08b_ray.wav`.
- **Мысли** записываются отдельно (`_thought` в имени). Обычным голосом, тише и ближе к микрофону, без эха: эхо и обработку я добавлю сам.
- Формат WAV или MP3, лучше 44.1 или 48 kHz. Без музыки и шумов.
- В начале и в конце каждого файла по полсекунды тишины, обрезать не нужно.
- Можно сделать 2–3 дубля одной реплики: назови `12_lily_take2.wav`, выберу лучший или ты скажешь, какой брать.
- Если удобнее, можно прислать одну длинную запись персонажа подряд, с паузой 2 секунды между репликами строго в порядке этого списка. Тогда я сам разрежу её на реплики.

Пометки в скобках — как играть, их не читать.

---

## GRANT / RAY (один актёр)

> **Голоса (ElevenLabs, аудио от автора, нарезано `engine/tools/cut_takes.py`):** Grant — «James Asher – Warm»; Ray — «Taylor – Clear, Soft»; Lily — «Cherry Twinkle – Bubbly and Sweet»; Mrs. Patterson — «Grandma Oxley»; Tasha — «Sarah – Approachable and Informative»; Vince — «Wyatt – Wise Rustic Cowboy». **Dana — временно Kokoro `af_heart`** (ждём запись). **Нет `04_grant`** (в таймлайне пустой слот 0.8 с).
>
> Таймлайн с паузами: `ep01-timeline.plan.json` → `python3 engine/tools/build_timeline.py series/01-broke-dad/ep01-timeline.plan.json` → `audio/ep01/timeline.json` + `_dialogue_preview.mp3`.

Грант в прологе — звонкий, самоуверенный, громкий. Рэй — та же душа, но голос ниже, с хрипотцой (тело пьющего человека). Интонация Рэя: сухая ирония, растерянность, потом решимость.

### Грант

| Файл | Реплика | Как играть |
|---|---|---|
| `02_grant.wav` | WOO-HOO! Another billion-dollar deal! Nothing can stop me now! | Кричит от восторга на ветру, на пике счастья |
| `04_grant.wav` | Oh no— | Улыбка сползает, резкий испуг, обрывается на полуслове |

### Рэй — вслух

| Файл | Реплика | Как играть |
|---|---|---|
| `08b_ray.wav` | ...These are not my hands. | Тихо, в шоке, хриплым утренним голосом |
| `09_ray.wav` | Where the hell am I? | Растерянно, оглядываясь |
| `11_ray.wav` | Hey, kid... who are you? | Мягко, неуверенно, искренне не знает |
| `18_ray.wav` | A daughter? Okay... and who the hell are YOU? | Пауза после «Okay», на «YOU» — нажим, разговор с отражением |
| `21a_ray.wav` | That's me? And... her? | Удивлённо, медленно, разглядывает фото |
| `23b_ray.wav` | Let me guess. He drank it. | Горько, с сарказмом |
| `25_ray.wav` | Pawned means I can get it back. | Первая надежда, тихая решимость |
| `47_ray.wav` | Something like that. | Коротко, с полуулыбкой |

### Рэй — мысли

| Файл | Реплика | Как играть |
|---|---|---|
| `08a_ray_thought.wav` | I crashed. I should be dead. | Ошеломлённо, медленно |
| `15_ray_thought.wav` | ...What did this guy do to them? | Тихо, со стыдом и злостью на Рэя |
| `20_ray_thought.wav` | Okay. So Ray has a full-time job. Drinking. | Сухая ирония, пауза перед «Drinking» |
| `21b_ray_thought.wav` | They look so happy. Ray, what did you do? | Грустно, почти шёпотом |
| `22_ray_thought.wav` | Dana. State champion. | Запоминает имя, с уважением |
| `23a_ray_thought.wav` | Something big stood here. A long time ago. | Задумчиво, как детектив |
| `24_ray_thought.wav` | Not sold. Pawned. | Читает квитанцию, оживляется |
| `33_ray_thought.wav` | I had a private chef. This guy has... ketchup. Empty ketchup. | Иронично, с паузой перед «ketchup», на «Empty» — уже не смешно |
| `34_ray_thought.wav` | ...Yeah. I'd cross him out too. | Тихо, с горечью |
| `35_ray_thought.wav` | No money for food. But always money for this. | Зло, сквозь зубы |
| `37_ray_thought.wav` | Every addict has a stash. Where would I hide one... if I were an idiot? | Хитро, с усмешкой |
| `41_ray_thought.wav` | His kid is starving, and he's saving up for beer. | Сдержанная злость |
| `45_ray_thought.wav` | Eight dollars. Feed three people. Go. | Деловито, как на совещании, быстро |
| `49_ray_thought.wav` | Lily. Her name is Lily. | Тепло, впервые нежно |
| `51_ray_thought.wav` | They won't eat with me in the room. Fine. I can wait. | Спокойно, с теплом |

---

## DANA

Усталая, измотанная женщина. С Рэем — холодная и резкая. С дочкой — нежная, но держится из последних сил.

| Файл | Реплика | Как играть |
|---|---|---|
| `13_dana.wav` | Wow. You drank so much you forgot your own daughter? | Холодно, с презрением, без крика |
| `14_dana.wav` | Don't look at him, baby. You know what happens when he's like this. | Тихо, наклонившись к дочке, со страхом в голосе |
| `27_dana.wav` | I know, baby. Here. The last one. Eat it all. | Нежно, через силу бодро |
| `29_dana.wav` | I ate at the diner. I'm full. | Врёт с улыбкой, в конце тихий вздох |
| `31_dana.wav` | Not on the fridge, honey. He'll get mad again. | Мягко, но твёрдо, с болью |
| `42_dana.wav` | That's it. By tonight he'll be wasted again. | Шёпотом, обречённо |

### Дана — мысли

| Файл | Реплика | Как играть |
|---|---|---|
| `36_dana_thought.wav` | Collecting cans. He'll cash them in and buy more beer. | Устало, без удивления |
| `40_dana_thought.wav` | Of course. His stash. Liquor store, here he comes. | Горько, с сарказмом |

---

## LILY (7 лет)

Нужен настоящий детский голос или очень убедительный детский тембр. Испуганная, тихая; в конце — первая робкая радость.

| Файл | Реплика | Как играть |
|---|---|---|
| `12_lily.wav` | Mom! Mommy! He's up! | Испуганно, зовёт из коридора, голос дрожит |
| `26_lily.wav` | Mom... my tummy hurts. I'm so hungry. | Сквозь слёзы, тихо |
| `28_lily.wav` | What about you? | Тихо, с заботой |
| `52_lily.wav` | Mom... he saved my drawing. | Шёпотом, с удивлением и надеждой |

---

## MRS. PATTERSON (~74)

Старушка-сплетница, скрипучий голос, смакует чужие грехи.

| Файл | Реплика | Как играть |
|---|---|---|
| `43_patterson.wav` | Ten in the morning and already on a beer run. Disgraceful. | Себе под нос у окна, с удовольствием осуждает |

---

## TASHA (23)

Кассир, скучает, жуёт жвачку, слегка насмешливая.

| Файл | Реплика | Как играть |
|---|---|---|
| `46_tasha.wav` | No beer today, Ray? You sick or something? | Лениво, с поднятой бровью, жвачка во рту |

---

## VINCE

Букмекер. Спокойный, вежливый — и от этого страшный. Звук пойдёт как из телефона (обработку сделаю сам).

| Файл | Реплика | Как играть |
|---|---|---|
| `53_vince.wav` | Six grand, Ray. Seven days. Or I come to the house. | Медленно, с улыбкой в голосе, паузы между фразами |

---

**Итого: 40 файлов.** Grant/Ray — 25, Dana — 8, Lily — 4, Mrs. Patterson — 1, Tasha — 1, Vince — 1 (Grant и Ray — один актёр, поэтому 2 + 23).
