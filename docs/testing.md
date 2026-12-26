# Foundation checks

## Reader guide and website controls

Build both [public packages](firebase-hosting.md). The [public guide tests](../tests/test_public_docs.py) compare the footer with the repository license and keep release labels outside the reader instructions. Follow [the visual checks](preview-checks.md#reader-guide-and-website-controls). Run [the isolated usage suite](usage.md#verification) against the demo Hosting emulator to test first visits, past choices, withdrawal at quota and browser privacy signals. Keep the external measurement script stubbed during these tests.

Use the [supported Python version](../pyproject.toml) and a POSIX shell (Git Bash or WSL on Windows). The foundation scripts use the standard library. CI checks the minimum and latest stable Python on Windows and Linux, and runs pinned Ruff and actionlint.
Git is needed for revision diagnostics and their tests. The required `foundation`
check aggregates Linux and Windows jobs; both must pass. Each job runs with
default-encoding warnings treated as errors.

```sh
sh scripts/check.sh
# Windows Git Bash, when Python is installed as python rather than python3:
PYTHON=python sh scripts/check.sh
# Strict encoding audit (use python instead of python3 on Windows):
python3 -X warn_default_encoding -W error::EncodingWarning -m unittest discover -s tests
python3 scripts/check_foundation.py --json
python3 scripts/check_foundation.py --ready --json
```

The shared entrypoint validates metadata, versions, skills, local Markdown links, the public documentation build and its HTML links, and unit tests. In PR CI it also requires a documentation impact decision in the PR body. README, catalog and CI use the same entrypoint. Foundation validator JSON includes `ok`, deterministic `errors`, and `ready` (whether discovery checks were requested). Failures exit nonzero.

The [schemas](../schemas/README.md) own field shapes. The Python gate adds internal-path/reference/dependency checks and ready/active semantics. Tests cover multi-error diagnostics, malformed structures, schema/constant parity, SemVer, service generation and rollback, link failures, CI command agreement and ruleset dry-run behavior.

For actual application suites follow the [test contract](../.agents/skills/app-launchpad/references/testing.md) and [evidence rules](../.agents/skills/app-launchpad/references/evidence.md). Record real commands/prerequisites in the relevant service skill after stack selection. `examples/` is synthetic reference material and never execution proof or a cataloged service. Raw local artifacts remain ignored under `qa/local/` or `qa/raw/`.

`PYTHON` selects one executable (a quoted path may contain spaces), not a command
plus arguments. On Windows, use `py -3` to locate/install Python if needed, then
set `PYTHON` to that executable; `PYTHON="py -3"` is not supported. UTF-8 mode is
not required. Symlink tests skip only when the platform denies or lacks symlink
creation; path, collision and lock tests still run. Missing review commits produce
a warning when Git history is available; fetch history or review and refresh the
continuation. Source archives can validate without Git history.

## Preview motion

The [browser check](../qa/preview-motion.cjs) uses Node, playwright-core and Chromium outside the public bundle. Serve both built packages on loopback, for example with the following commands from the repository root. Use an empty scratch directory for the builds.

```sh
preview=$(mktemp -d)
python3 scripts/build_public_docs.py --output "$preview/hosting" --hosting --publish-for theharithsa/statify
python3 scripts/build_public_docs.py --output "$preview/statify" --publish-for theharithsa/statify
python3 -m http.server 49274 --bind 127.0.0.1 --directory "$preview"
```

In another shell, make playwright-core available to Node. Set CHROMIUM to the browser executable if using a local installation. Run both checks, then stop the local server.

```sh
node qa/preview-motion.cjs http://127.0.0.1:49274/hosting/
node qa/preview-motion.cjs http://127.0.0.1:49274/statify/
```

The script tests a delayed download locally. See [preview transitions](preview-checks.md#preview-transitions) for the additional visual checks.
