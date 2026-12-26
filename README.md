# Trivet

Say everything on your mind to your AI. Trivet picks three things, and at least one moves you towards where you want to go.

## Add it
You need [Node](https://nodejs.org) 22.20 or newer, which is free. Trivet uses it to keep its notes on your computer.

| Your app | Do this |
|---|---|
| Claude app | **Customize**, **Plugins**, **Add**, **Add marketplace**, **Add from a repository**, then enter `KarthikPakki/trivet-plugin` and add Trivet. Needs a paid plan |
| Claude Code | `/plugin install trivet --marketplace KarthikPakki/trivet-plugin` |
| Codex | `npx skills add KarthikPakki/trivet-plugin --skill trivet -g -a codex -y` |
| Cursor | `npx skills add KarthikPakki/trivet-plugin --skill trivet -g -a cursor -y` |
| Other | `npx skills add KarthikPakki/trivet-plugin --skill trivet -g` |

Then start a new chat and say **Start Trivet**. In the Claude app, use the **Code** tab.

To update anything added with `npx`, run `npx skills update trivet -g`.

## Your first five minutes
Trivet asks seven short questions, one at a time. It shows you each line before saving it. Then say everything on your mind, and it picks three.

## After that
| Say | What happens |
|---|---|
| "My head is full" | You talk, it picks three |
| "My trivet" | Today's three and your board |
| "I did the first one" | It remembers |
| "What have you learned about me?" | See it, change it, undo it |

## What it keeps
Your four pages, the names of things you mentioned, what you picked with its first step, time and reason, what you finished, and what changed on your pages. When it points something out, or you skip your direction for a day, it saves which kind of answer you gave, not your words. If you try the blind test, it saves which list you chose. It all stays in a folder called `Trivet` in your user folder. Nothing is sent to us. What you say is handled by the AI app you use.

## Remove it
In Claude, remove the plugin. Anywhere else, run `npx skills remove trivet -g`. Then delete the `Trivet` folder. If you set up a morning message, delete that scheduled task in your AI app too.

If you're in danger or thinking about hurting yourself, contact your local emergency number or a crisis line. In Canada and the US, call or text 988.

## Licence

MIT. See [LICENSE](LICENSE).
