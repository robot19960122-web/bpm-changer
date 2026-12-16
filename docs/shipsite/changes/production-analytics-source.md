# Production analytics: source discovery

## Confirmed from the pinned snapshot

The supplied snapshot at `53f2e460c6b0bb0cdee0bb9102b10da0353b47db`, the current default-branch head, contains `README.md` and `.github/workflows/shipsite-check.yml`. The README identifies BPM Changer as an online audio tempo editor. It names no application repository, directory, or build command.

The workflow explains where its build input comes from, but does not identify the application source location or production build entrypoint. The build-check job passes `SHIPSITE_CHECK_ID` and `SHIPSITE_VERSION_ID` to `shipsite-link --ci-check`, which downloads and builds the sealed source for the version under check rather than building this checkout. Its sparse checkout of `/package-lock.json` is for cache keying; the `repo/.next/cache` path used in the engineer session is also a cache reference, not a build entrypoint. Neither path establishes that application source is present at the pinned base.

The engineer session uses `shipsite-link --agent-session` with the version ID and a checkout at `repo` as the working-copy destination. The workflow describes laying the selected version over that checkout. It also describes a read-only session used by the tester and deploy agent, with deployment from the version's commit. The workflow does not expose the production source ref, sealed-source location, application root, or app-specific build command for this site. The build-check job itself does not deploy.

## Source access needed for implementation

Shipsite needs to identify the exact version serving `bpmchanger.com` and make its source available to the follow-up task as a pinned, patchable working tree. That means the repository, commit, and application root if the source is in Git, or the exact Shipsite version and its materialized sealed source if it is not available in this checkout. Include the build manifest and production build entrypoint if they are kept outside that tree. The missing input is source context, not new Cloudflare credentials or analytics IDs.

| Surface | Path evidence and what is missing |
| --- | --- |
| Shared layout | No path is evidenced. The application tree is needed to find the layout shared by the live home page and other routes. |
| Site-owned settings | No settings path is evidenced. The change says `lib/site-config.json` is not managed here; locate the site's existing settings module rather than creating that file on assumption. |
| Production CSP | No path or header rule is evidenced. Recover the application and Worker header configuration to find what sets the live policy. |
| Worker and D1 | No Worker entrypoint, binding declaration, or binding name is evidenced. Recover the Worker source and effective production binding declarations so the follow-up uses the D1 database already bound to the Worker. |
| Migrations | No directory, migration files, or ordering are evidenced. Recover the existing migration configuration and files before adding a migration beside them. |
| Event route | `/api/_site/events` is named by the change and event contract, not by the repository files. Recover the application and Worker routing and handlers to determine whether `POST` is already implemented and where it belongs. |

## Existing target and pending work

The change record identifies `bpmchanger.com` and Cloudflare Worker `bpm-changer` as the existing production target. The README and workflow do not independently establish that mapping. Preserve both targets; Shipsite handles deployment and live verification separately.

This document is discovery only, not the analytics fix. The follow-up must use the recovered source to store the supplied `analyticsTags` once in the site's settings, load the configured tags only in production from the shared layout, and update the existing production CSP for the required vendor scripts and reporting endpoints. Where the event contract requires route or schema work, reuse the existing Worker D1 binding and place any migration beside the existing ones. Then run `run_qa_checks` to verify that the application reads `analyticsTags` and that the applicable event route responds. No application, workflow, deployment configuration, or infrastructure changes are part of this task.
