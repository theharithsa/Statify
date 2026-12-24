# Statify

Statify offers a thought each morning and evening. A nearby story appears when one fits. Explore the [interactive preview](https://theharithsa.github.io/statify/) or [start with the app guide](https://theharithsa.github.io/statify/docs/product.html). This repository owns the public website and documentation. The [Android app](https://github.com/theharithsa/statify-mobile-android) has its own releases.

## Android 0.4.0 internal beta

The guides cover build 8 with the 0.2.0 service update. Build 7 already includes summaries and a publisher link. Check your installed version before looking for private lines or cloud history.

| Guide | What you can explore |
| --- | --- |
| [Product](https://theharithsa.github.io/statify/docs/product.html) | Choose a city and interests, save a thought or write a private line |
| [Backend design](https://theharithsa.github.io/statify/docs/technical.html) | Follow the 6 am and 6 pm schedule, source checks and shared summaries |
| [Learning and data](https://theharithsa.github.io/statify/docs/learning.html) | Understand optional personalisation and delete learned preferences |
| [Settings](https://theharithsa.github.io/statify/docs/settings.html) | Change notifications, the on-device archive, cloud history and learning independently |
| [Privacy](https://theharithsa.github.io/statify/docs/privacy.html) | See retention periods, [erase cloud history](https://theharithsa.github.io/statify/docs/privacy.html#cloud-history) or [delete an account](https://theharithsa.github.io/statify/docs/privacy.html#delete-account) |

The preview uses fictional stories and weather. Feedback stays in memory until you reload. Theme and motion preferences last for the browser tab’s session. You can try it without an account, location access or an API key. Publishing these pages creates no Firebase resources and collects no training examples.

The historical [design PDF](site/media/Statify.pdf) and [web copy of the walkthrough](site/media/Statify.mp4) come from the [Android design revision](https://github.com/theharithsa/statify-mobile-android/tree/ebf98bd8b01eb391a3dc686c4bc99d24652b5598). These prototype screens predate the beta. The site reuses its C3 butterfly, Plus Jakarta Sans and animated linework.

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

Open [the local preview](http://127.0.0.1:8000/statify/). Visit each guide from the landing page and try both themes at a phone width. Switch Morning to Evening, open a sample brief and check the third History sample has a thought on its own. The site is published by source revision. Inspect the source-revision metadata on the deployed home and privacy pages before recording a rollout. Stop the server with Ctrl+C. For another build, start with a fresh preview directory. The builder refuses to overwrite an existing site.

## Make a change

- Edit the landing page and its browser interactions in [site](site/). Guide content lives in [the guide manifest](docs/public-guides.json) and [HTML fragments](site/guides/).
- Link your pull request to an issue on the [Statify Project](https://github.com/users/theharithsa/projects/10). Follow the [contribution guide](CONTRIBUTING.md) and update the relevant [service skill](skills/catalog.json) and continuation with checks you ran.
- The [Pages workflow](.github/workflows/product-pages.yml) packages the public files for review. An eligible default-branch build deploys the artifact when Pages is enabled. Check the [published site](https://theharithsa.github.io/statify/) after delivery.

[Changelog](CHANGELOG.md) · [Report a vulnerability privately](SECURITY.md) · [MIT license](LICENSE) · [Font license](site/media/OFL-PlusJakartaSans.txt)

Template version: **1.20.0** · [App Launchpad source](https://github.com/theharithsa/app-launchpad-template/tree/ca35d3a7728cf3b42d1317639dc1c9efc7b8f6d7) · [Template history](docs/template-changelog.md)
