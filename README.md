# Verb Builder

A Latin verb trainer for CE Latin Levels 1 to 3. It covers all 107 verbs on the ISEB prescribed vocabulary lists (Classics syllabus V7.1, Appendix I), each at the level where the syllabus prescribes it.

Live at https://je2950.github.io/verbbuilder/

## Modes

- **Sort**: drag each verb card into its conjugation box, or tap a card and then tap a box.
- **Build**: snap a stem brick, a vowel / tense sign brick and an ending brick together to make the form asked for. Present, imperfect and perfect. Hints come in three steps, and wrong bricks are marked in red.
- **Quiz**: rounds of 10 questions translating verb forms in both directions, with multiple choice and typed answers. Typed English answers accept any standard rendering ("we were loving", "we used to love", "she's loved"), and forms that belong to two tenses (legit, venit) accept both.

All three modes share the level and conjugation filters. Levels are cumulative (Level 2 includes Level 1). Tick "New at this level only" to practise just the verbs added at that level.

Touch screens can drag too: bricks lift as soon as you move them, and verb cards lift after a short press and hold, so a quick swipe still scrolls the page.

## Files

| File | What it does |
|---|---|
| `index.html` | The whole app: markup, styles, verb data and logic. |
| `tailwind.css` | Prebuilt Tailwind utilities used by the page. |
| `in.css`, `tailwind.config.js` | Inputs for rebuilding `tailwind.css`. |
| `icon.png`, `apple-touch-icon.png` | The brick icon. |

## Editing

The verb data is the `VERBS_DB` array near the top of the script in `index.html`. Each entry holds the principal parts, conjugation, level, meaning, and the present and perfect stems.

After adding Tailwind classes to the page, rebuild the CSS:

```
npx tailwindcss@3 -i in.css -o tailwind.css --minify
```
