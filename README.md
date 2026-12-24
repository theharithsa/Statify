# Statify

Statify pairs one local story with one short reflection every six hours. This repository contains the [website](https://theharithsa.github.io/statify/), an interactive preview and the design notes for the proposed service. The [Android app](https://github.com/theharithsa/statify-mobile-android) has its own repository.

## Explore the design

| Guide | What you can explore |
| --- | --- |
| [Product](https://theharithsa.github.io/statify/docs/product.html) | How an edition fits into the day and how the app looks in light and dark mode |
| [Backend design](https://theharithsa.github.io/statify/docs/technical.html) | How the proposed service would choose a local story, adapt its tone and send a notification |
| [Learning and data](https://theharithsa.github.io/statify/docs/learning.html) | How feedback changes topic preferences and where optional training data would live |

The preview uses fictional stories and weather. Feedback stays in memory until you reload. Theme and motion preferences last for the browser tab’s session. You can try it without an account, location access or an API key. Publishing these pages creates no Firebase resources and collects no training examples.

The [design PDF](site/media/Statify.pdf) and [web copy of the walkthrough](site/media/Statify.mp4) come from the [Android design revision](https://github.com/theharithsa/statify-mobile-android/tree/ebf98bd8b01eb391a3dc686c4bc99d24652b5598). The site reuses its C3 butterfly, Plus Jakarta Sans and animated linework.

## Preview locally

Use Python 3.12, Git and a POSIX shell. Git Bash or WSL works on Windows. The local build uses the Python standard library.

```sh
git clone https://github.com/theharithsa/statify.git
cd statify
PYTHON=python3.12 sh scripts/check.sh
preview=$(mktemp -d)
python3.12 scripts/build_public_docs.py --publish-for theharithsa/statify --output "$preview/statify"
python3.12 -m http.server 8000 --bind 127.0.0.1 --directory "$preview"
```

Open [the local preview](http://127.0.0.1:8000/statify/). Visit each guide from the landing page and try both themes at a phone width. Stop the server with Ctrl+C. For another build, start with a fresh preview directory. The builder refuses to overwrite an existing site.

## Make a change

- Edit the landing page and its browser interactions in [site](site/). Guide content lives in [the guide manifest](docs/public-guides.json) and [HTML fragments](site/guides/).
- Link your pull request to an issue on the [Statify Project](https://github.com/users/theharithsa/projects/10). Follow the [contribution guide](CONTRIBUTING.md) and update the relevant [service skill](skills/catalog.json) and continuation with checks you ran.
- The [Pages workflow](.github/workflows/product-pages.yml) packages the public files for review. An eligible default-branch build deploys the artifact when Pages is enabled. Check the [published site](https://theharithsa.github.io/statify/) after delivery.

[Changelog](CHANGELOG.md) · [Report a vulnerability privately](SECURITY.md) · [MIT license](LICENSE) · [Font license](site/media/OFL-PlusJakartaSans.txt)

Template version: **1.20.0** · [App Launchpad source](https://github.com/theharithsa/app-launchpad-template/tree/ca35d3a7728cf3b42d1317639dc1c9efc7b8f6d7) · [Template history](docs/template-changelog.md)
