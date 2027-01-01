# Голоса ElevenLabs

API-ключ хранится в настройках облачного окружения «Animations» (секрет для api.elevenlabs.io, заголовок xi-api-key) — в коде и в репозитории его нет. С Ep 9 используется второй аккаунт ElevenLabs; голоса из таблицы добавлены в его библиотеку. Модель: `eleven_v4`.

| Персонаж | Голос | voice_id |
|---|---|---|
| Ray / Grant | James Asher - Warm | `eAfWChXHgEDRml6UPX9A` |
| Dana | Ivanna - Seductive & Intimate | `tQ4MEZFJOzsahSEEZtHK` |
| Carl | Odom - Upbeat, Energetic, Playful | `7zoixx2reelPHqsL6WsW` |
| Mitch | Lucius P - Happy, Cheerful Character | `PbdeBaBBJTgZkIRcTU1J` |
| Lily | Cherry Twinkle - Bubbly and Sweet | `XJ2fW4ybq7HouelYYGcL` |
| Mrs. Patterson | Grandma Oxley | `vFLqXa8bgbofGarf6fZh` |
| Earl (ломбард) | Spuds Oxley - Grandpa | `NOpBlnGInO9m6vDvFkFC` |
| Vince | Wyatt - Wise Rustic Cowboy | `YXpFCvM1S3JbWEJhoskW` |
| Tasha (кассир) | Sarah - Approachable and Informative | `Nhs7eitvQWFTQBsf0yiT` |
| Rosie (закусочная, Ep 8) | Sorrel - Warm, Natural, Conversational (us midwest, raspy) | `U8IgIt6wJwcg8P18O4tl` |
| Посетитель закусочной (Ep 8) | Jacob L. - Merry Santa & Christmas | `0Dh7kNo8yRiNwU8UuOH0` |
| Trent Maddox (Ep 8, ТВ) | Alan - Deep & Smooth Commercial Narrator | `MnXpgT0t34GbXS2z7PH2` |
| School teacher (Ep 10) | Courtney - Friendly & Conversational | `xd8j2LFPw16XKmJ5qeBK` |
| Ведущий Hale (превью) | Hale - Expressive, Deep and Emotive | `wWWn96OtTHu1sn8SRGEr` |

Пример запроса:
```bash
curl -s https://api.elevenlabs.io/v1/text-to-speech/<voice_id>?output_format=mp3_44100_128 -H 'Content-Type: application/json' -d '{"text":"...","model_id":"eleven_v4"}' -o line.mp3
```
