# Unload

Say everything on your mind to your AI. Unload picks three things, and at least one moves you towards where you want to go.

## Add it
You need [Node](https://nodejs.org) 22.20 or newer, which is free. Unload uses it to keep its notes on your computer.

| Your app | Do this |
|---|---|
| Claude app | **Customize**, **Plugins**, **Add**, **Add marketplace**, **Add from a repository**, then enter `KarthikPakki/unload-plugin` and add Unload. Needs a paid plan |
| Claude Code | `/plugin install unload --marketplace KarthikPakki/unload-plugin` |
| Codex | `npx skills add KarthikPakki/unload-plugin --skill unload -g -a codex -y` |
| Cursor | `npx skills add KarthikPakki/unload-plugin --skill unload -g -a cursor -y` |
| Other | `npx skills add KarthikPakki/unload-plugin --skill unload -g` |

Then start a new chat and say **Start Unload**. In the Claude app, use the **Code** tab.

To update anything added with `npx`, run `npx skills update unload -g`.

## Your first five minutes
Unload asks seven short questions, one at a time. It shows you each line before saving it. Then say everything on your mind, and it picks three.

## After that
| Say | What happens |
|---|---|
| "Unload this" | You talk, it picks three |
| "My unload" | Today's three and your board |
| "I did the first one" | It remembers |
| "What have you learned about me?" | See it, change it, undo it |

## What it keeps
Your four pages, the names of things you mentioned, what you picked and what you finished. They stay in a folder called `Unload` in your user folder. Nothing is sent to us. What you say is handled by the AI app you use.

## Remove it
In Claude, remove the plugin. Anywhere else, run `npx skills remove unload -g`. Then delete the `Unload` folder.

If you're in danger or thinking about hurting yourself, contact your local emergency number or a crisis line. In Canada and the US, call or text 988.
