# Tune

Read `SKILL.md` in the folder above first for the tool. **Learning means a line changed.** Never say you've learned something unless `learn` or `set` just succeeded.

1. **They told you directly** ("I work evenings now"): show the exact old and new line, get a yes, save.
2. **They changed your list.** One change is just that day. When the same kind of change has happened three times, name the three and propose one line. If they say no, leave it.
3. **They answered a poke.** Dropping a goal is a fine answer. Offer to move the line from Direction to Not now, in both pages.
4. **How often:** `set` with `{"poke":"weekly"}`, `daily` or `off`.

`learn` takes `{"page":"how-i-work","add":"new line","replace":"whole old line","why":"their words"}`. Leave out `replace` to add and `add` to remove. If Direction is full, ask which line goes; never decide that for them.

To undo, find the change in `log.jsonl` (`was` holds the old line) and make the reverse change with `learn`. If they ask what you know, show the four pages and the last few changes. To forget everything, tell them the folder to delete; don't delete it for them.
