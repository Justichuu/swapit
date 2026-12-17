# swapit

Find and replace a token in a folder. Writes a receipt. Does not commit. For people and scripts that need an exact replace across the text files and file names of a folder. Needs Node.js 18 or newer and nothing else.

[chuumind.com](https://chuumind.com)

```
node swapit.js --from OLD --to NEW --root .
```

`--to` may be empty to delete the token. Exact string, not a regex.
Skips `.git` and `node_modules`. Skips non-text. Renames files and folders
that contain the token. Skips symbolic links and files that are not valid UTF-8 text. A rename is skipped, and listed under `skipped`, when the new name already exists. A file or folder that cannot be read, written or renamed is listed there too, and the run goes on. Edits happen in place, with no dry run and no undo. `--root` defaults to the current folder. A flag value cannot start with `--`.

The receipt is `swapit-receipt.json` in the root folder, or the path given with `--out`. It holds the absolute root path, so do not commit it. `ok` is true whenever the run finishes, even with no hits, so read `counts` and `skipped`. Do not
edit files to confirm.

```
npm test
```

That runs `node swapit.js --check`, the built-in self-test (it prints `swapit check ok`), then the unit tests in `tests/` with `node --test`. CI runs them on Ubuntu and Windows. A separate test, `tests/test_leadkit_proof.py`, checks `PROOF.idm` and is skipped unless LeadKit is found (set `LEADKIT_HOME`).

Cursor skill: `.cursor/skills/swapit/SKILL.md`. Not a coding-style skill.

MIT. Justichuu.
