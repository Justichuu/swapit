# Changelog

Every notable change to this project, newest first, written for the people who use it, not a list of commits.
Format: Keep a Changelog 2.0.0 (keepachangelog.com/en/2.0.0). Versions: ChuuVersion, tags invented in U's naming: up to 8 faces of 1, 0 and u with a dot (u.1.0u, 1u10.01uu).
Stages: experimental, staging (waiting for a Review yes), stable (HEAD at a version tag); manifests keep their formats.
A release moves everything under Unreleased to `## [VERSION] - YYYY-MM-DD`; empty sections are left out.
Each entry carries its tag: [W] witnessed, naming the run that showed it; [R] reasoned; [A] asserted.
Not checked says what was not, and the one thing that would settle it.

## [Unreleased]

### Added

- 2026-12-17 [W] Unit tests in `tests/swapit.test.js`, run by `npm test` (11 pass on Linux, node 22).
- 2026-12-17 [A] CI on Ubuntu and Windows, node 18 and 22; dependabot for GitHub Actions.

### Changed

- 2026-12-14 [R] README: the receipt line now says where the receipt is written (`--out`), that `ok` is true whenever the run finishes, and to read `counts` and `skipped`. Checked against `swapit.js`, `run()`.
- 2026-12-14 [R] README: the test line no longer says "One check"; it says what `--check` runs and names the separate `PROOF.idm` test.
- 2026-12-14 [R] README: added who it is for, the Node.js 18 requirement, and the limits (symbolic links, non-UTF-8 files, blocked renames, in-place edits, `--root` default, flag values, absolute root in the receipt), each read from `swapit.js`.

### Fixed

- 2026-12-17 [W] A file that could not be written no longer stops the run with no receipt; it is listed under `skipped`. Run as an unprivileged user on a read-only file.
- 2026-12-17 [W] A folder that cannot be read is listed under `skipped` instead of vanishing. Run on a mode-000 folder.
- 2026-12-17 [R] A case-only rename (Readme to README) is no longer blocked on Windows and macOS disks.

### Not checked

- 2026-12-14 [R] No command was run in this pass, so `node swapit.js --check` and the README example have no fresh output here. Running them once settles it.
- 2026-12-17 [U] The case-only rename was not run on a case-insensitive disk; the windows-latest CI job settles it.
