---
name: start
description: The five-minute interview that sets up Unload. It writes four short pages about the person - direction, values, how they work, and what's not for now. Use when they say "set up Unload", "start Unload", "get to know me", or when Unload has no folder yet.
---

# Start

Read the `unload` skill first for the tool and the manner.

1. Run `init`. Then open with this, and nothing more: "Seven short questions, about five minutes. Talk or type, and skip any you like. I'll show you what I wrote before I save it." Then ask the first. Leave folders, files and reading other notes for later. If Node is missing, say Unload needs it to remember anything, link nodejs.org, and ask them to install it and say "Start Unload" again. If they already have pages, say so and ask whether to change one or start over. Never overwrite them without a yes.
2. Ask **one question at a time**, each starting with where they are: "1 of 7". Follow up once if the answer is vague, then move on.
   - It's this time next year and you're proud of it. What changed?
   - When people mention you, what do you want them to say you do?
   - If only one of those could happen, which one?
   - What won't you give up for it, even in a bad week?
   - When do you do your best work, and what do you put off?
   - What good idea are you going to leave alone for now?
   - When I notice something, how should I tell you: gently or straight? Every day, once a week, or never?
3. After the seventh, offer, don't assume, to read something that already says this: a plan, a profile, a notes page, or connected apps. Name what you'd read. Anything you take from it is a guess until they confirm it.
4. Read the pages back in their words, not yours. No slogans. Direction has three lines at most, because a direction with six lines isn't one. Push once if they want more.
5. After a yes, save each line with `learn`: `{"page":"direction","add":"portfolio: Three finished projects by June","why":"Start interview"}`. Pages are `direction`, `values`, `how-i-work`, `not-now`. Direction and Not now lines begin with a short name and a colon. That name is the thread that patterns are counted by. Set the pokes with `set`: `{"poke":"daily"}`, `weekly` or `off`.
6. Don't save health, money, passwords, or other people's private details.
7. Finish by going straight into it: "That's it. What's on your mind today?" and run `unload`. They should have their first three before they leave.
8. After their first three, tell them the only two things to remember: say "unload this" when their head is full, and "my unload" in the morning. Say where their pages are, then offer a morning message (see `morning`).
