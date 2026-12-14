# engine — сборка серий кодом (Remotion)

Персонажи, фоны и анимация нарисованы кодом (SVG + React), видео рендерится в mp4.

## Рендер

```bash
npm install
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx remotion render src/index.ts ep01-proto out/ep01-proto.mp4 --browser-executable=$BX --concurrency=4 --crf=18
```

## Структура

- `src/characters/Puppet.tsx` — **временная** упрощённая «кукла» прототипа; заменяется персонажами в стиле `channel/character-style.md`. Сейчас:: глаза, брови, формы рта, руки, слёзы, дыхание.
- `src/characters/cast.tsx` — внешность персонажей сериала 01.
- `src/scenes/sets.tsx` — фоны и предметы.
- `src/scenes/Ep01Proto.tsx` — планы серии 1 (прототип, первые 17 с).
- `src/lib/anim.ts` — моргание, заглушка липсинка, плавные переходы.
- `src/lib/ui.tsx` — камера, субтитры, хук-заголовок, плашка сериала, веки POV, виньетка.

## Озвучка (следующий шаг)

Автор присылает аудио реплик. Дальше автоматически:
1. Whisper → время каждого слова → субтитры и длина планов.
2. Rhubarb Lip Sync → формы рта по кадрам → заменяют `fakeTalk()`.
