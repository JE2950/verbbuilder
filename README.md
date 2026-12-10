# Verb Builder

A Latin verb trainer for CE Latin Levels 1 to 3. It covers all 107 verbs on the ISEB prescribed vocabulary lists (Classics syllabus V7.1, Appendix I), each at the level where the syllabus prescribes it.

Live at https://je2950.github.io/verbbuilder/

## Modes

- **Sort**: drag each verb card into its conjugation box, or tap a card and then tap a box.
- **Build**: snap a stem brick, a vowel / tense sign brick and an ending brick together to make the form asked for. Present, imperfect and perfect. Hints come in three steps, and wrong bricks are marked in red.
- **Quiz**: rounds of 10 questions translating verb forms in both directions, with multiple choice and typed answers. Typed English answers accept any standard rendering ("we were loving", "we used to love", "she's loved"), and forms that belong to two tenses (legit, venit) accept both.
- **Gym**: quick-fire activities modelled on Language Gym: Conjugate (type the form), Gapped tables (from memory or with a word bank), Pick the ending, Match up (meanings, and forms to English), One of three, Anagram, Beat the Robot (put the vowels back against the clock) and Boxing. The Gym adds its own tense and person filters.
- **Worksheets**: printable A4 worksheets from the same filters. Choose a random mix (say four activities) or tick the activities you want, set the number of questions, and print or save as PDF. An answer key prints on its own page. Paper-only activities: sorting verbs into conjugations and translating forms into English.

All the modes share the level and conjugation filters. Levels are cumulative (Level 2 includes Level 1). Tick "New at this level only" to practise just the verbs added at that level.

Touch screens can drag too: bricks lift as soon as you move them, and verb cards lift after a short press and hold, so a quick swipe still scrolls the page.

## Files

| File | What it does |
|---|---|
| `index.html` | The whole app: markup, styles, verb data and logic. |
| `tailwind.css` | Prebuilt Tailwind utilities used by the page. |
| `in.css`, `tailwind.config.js` | Inputs for rebuilding `tailwind.css`. |
| `gym.js` | The Gym activities. The same file is used in the Noun Trainer. |
| `worksheet.js` | The printable worksheets. The same file is used in the Noun Trainer. |
| `gym/` | Gym pictures (gloves, robot, climbing wall), made in Gemini. |
| `icon.png`, `apple-touch-icon.png` | The brick icon. |

## Editing

`gym.js` and `worksheet.js` are shared with the Noun Trainer: if you change either, copy it to both repos.


The verb data is the `VERBS_DB` array near the top of the script in `index.html`. Each entry holds the principal parts, conjugation, level, meaning, and the present and perfect stems.

After adding Tailwind classes to the page, rebuild the CSS:

```
npx tailwindcss@3 -i in.css -o tailwind.css --minify   # scans index.html, gym.js and worksheet.js
```
