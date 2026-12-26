---
name: start
description: The five-minute interview that sets up Unload. It writes four short pages about the person - direction, values, how they work, and what's not for now. Use when they say "set up Unload", "start Unload", "get to know me", or when Unload has no folder yet.
---

# Start

Read the `unload` skill first for the tool and the manner.

1. Say it takes about five minutes, they can talk or type, and the pages are plain files in a folder on their computer. Claude reads them when Unload runs. Run `init`.
2. Ask **one question at a time**. Follow up once if the answer is vague, then move on.
   - It's this time next year and you're proud of it. What changed?
   - When people mention you, what do you want them to say you do?
   - If only one of those could happen, which one?
   - What won't you give up for it, even in a bad week?
   - When do you do your best work, and what do you put off?
   - What good idea are you going to leave alone for now?
   - When I notice something, how should I tell you: gently or straight? Every day, once a week, or never?
3. Offer, don't assume, to read something that already says this: a plan, a profile, a notes page, or connected apps. Name what you'd read. Anything you take from it is a guess until they confirm it.
4. Read the pages back in their words, not yours. No slogans. Direction has three lines at most, because a direction with six lines isn't one. Push once if they want more.
5. After a yes, save each line with `learn`: `{"page":"direction","add":"portfolio: Three finished projects by June","why":"Start interview"}`. Pages are `direction`, `values`, `how-i-work`, `not-now`. Direction and Not now lines begin with a short name and a colon. That name is the thread that patterns are counted by. Set the pokes with `set`: `{"poke":"daily"}`, `weekly` or `off`.
6. Don't save health, money, passwords, or other people's private details.
7. Offer a morning message (see `morning`), then ask what's on their mind today and run `unload`.
