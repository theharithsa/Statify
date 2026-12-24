# Delivery

- [Issue-to-merge and release procedure](../.agents/skills/app-launchpad/references/github-release.md)
- [Authorization and safety](../.agents/skills/app-launchpad/references/safety.md)
- [Evidence states](../.agents/skills/app-launchpad/references/evidence.md)
- [PR documentation and Pages workflow](../.agents/skills/app-launchpad/references/product-launch.md#documentation-on-every-pr)
- [Baseline repository ruleset](repository-ruleset.md)
- [Template versions and consumer upgrades](versioning.md)

## This project's delivery record

The owner maintains [Statify](https://github.com/theharithsa/statify) and [its project](https://github.com/users/theharithsa/projects/10). The public website ships from issue-linked, checked pull requests to main by source revision. Use the [Firebase Hosting guide](firebase-hosting.md) for the deployment job, trigger restrictions, live checks and recovery. Website delivery, backend releases and Play availability are separate decisions.

Use the [release walkthrough](promotion-walkthrough.md) for a staged application or package.

## Service ownership check

Selectively adopted `scripts/check_foundation.py` and `tests/test_service_gate.py` from [the App Launchpad candidate](https://github.com/theharithsa/app-launchpad-template/commit/f074435af324f15dd8e1054d83fb98316a36f997). This is a tooling patch on the existing template version. Review the upstream PR before merging the downstream change.
