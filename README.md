# Encore

Swipe through songs, like or skip them, and learn which music someone really loves.

Each song plays as a card. The listener taps **♥ Like**, **★ Love** or **✕ Not for me** (or swipes right, up or left).
Votes are stored per device in Supabase together with the name the listener typed, so you can see who voted what.

- `public/` - the static site Vercel serves (no build step)
  - `index.html`, `app.js`, `style.css` - the swipe app (Latvian and English)
  - `results.html`, `results.js` - results table for the organiser, opened with `/results?key=...`
  - `decks/` - song lists. `index.json` names the decks and the default one; open another deck with `/?deck=<id>`
  - `audio/` - the MP3s the decks point to
  - `config.js` - Supabase URL and publishable key (safe to be public)
- `supabase/schema.sql` - tables and the functions the browser calls

## Data model

- `devices` - one row per browser (random UUID kept in localStorage), with the listener's name and user agent
- `votes` - one row per device, deck and song: `-1` not for me, `1` like, `2` love, plus seconds actually listened

Row level security is on with no policies, so the public key can only call the functions
`register_device`, `cast_vote`, `remove_vote`, `my_votes` and `deck_results` (the last one needs the results key
stored in `private.settings`).

## Rounds

A song with `"round": 2` is held back: the listener first rates every round 1 song, gets a "job done" screen,
and only hears round 2 after tapping "Yes, I want to hear more". Songs already chosen for the book are left out
of the deck file.

## Add a new deck

1. Put the MP3s in `public/audio/`.
2. Add `public/decks/<id>.json` with `{"id", "title": {"lv","en"}, "songs": [{"id","title","composer","audio",...}]}`.
3. Add the id to `public/decks/index.json`.

## Useful SQL

```sql
-- Ranking for one deck
select song_id,
       sum(vote) as score,
       count(*) filter (where vote = 2) as love,
       count(*) filter (where vote = 1) as "like",
       count(*) filter (where vote = -1) as nope
from votes where deck = 'iconic-piano'
group by song_id order by score desc;
```
