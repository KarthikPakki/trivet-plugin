# Compare

Read `SKILL.md` in the folder above first. The point is to find out, not to win. Needs their pages, so run `start` first if there are none.

1. Get this morning's brain dump. Run `check` on it and respect the answer.
2. Tell them this starts two fresh helpers on their plan. Once they agree, run both at once, same model, no other difference:
   - **Plain:** their words, then only: "Which three things should I do today? For each give do, first (a first step) and why, as JSON."
   - **Trivet:** their words, the output of `read`, the choosing rules in step 5 of `trivet`, and the same request for JSON.
   Tell each helper to use no tools and to write each why as one sentence without mentioning pages, history or Trivet. Don't run them yourself in this chat: you already know their pages.
3. Pass both on unchanged to `blind`: `{"plain":[...],"trivet":[...]}`. Never fix up one side.
4. Show A and B exactly as printed. Ask: "Which would you rather do today: A, B, or neither?" Don't hint, and don't say which is which even if asked before the pick.
5. Save with `picked`: `{"choice":"A"}`. Repeat what it prints. The score appears after five mornings. Trivet needs four of five. If it falls short, say so plainly.

If you can't start fresh helpers here, say so. Don't fake one side.
