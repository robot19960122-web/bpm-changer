# Production homepage source discovery

## Pinned repository and hosting record

The pinned GitHub repository is identified in `README.md` as `bpm-changer`. Its owner and clone URL are not shown in the supplied evidence. The pinned base is `2a897e4e6f869d21fe296938ab201e72230310e3`, reported by the repository snapshot as the current default-branch head. `README.md` describes an online audio tempo editor but does not point to its source. The supplied index contains only `README.md` and `.github/workflows/shipsite-check.yml`; neither contains the homepage or audio editor. The repository API did not resolve `b5d39c86` as a commit in this repository, so it does not establish a source ref.

Shipsite's hosting record names `bpmchanger.com` and Cloudflare Worker `bpm-changer` and says Shipsite deploys the merge. This identifies the existing hosting target, not the source revision currently serving it. No live source mapping is verified here.

## What the workflow establishes

In `.github/workflows/shipsite-check.yml`, the `check` job invokes `shipsite-link --ci-check` with `SHIPSITE_VERSION_ID`. The workflow says it builds sealed source downloaded for that version, not the checked-out repository; the GitHub-hosted sparse checkout is for the package-cache key. This job does not deploy.

The engineer-session comments describe overlaying the version being worked on onto a checkout and allowing pushes to a `shipsite/` branch. The read-only-session comments describe checking out a version's commit for Shipsite's tester and deploy agent. These are workflow mechanisms, not references to a specific production version, repository ref, or homepage file. The `/` route source, comparison-table entrypoint, and homepage pitch-preserving preview entrypoint cannot be determined from the supplied files.

## Prerequisite for implementation

Shipsite must identify the release currently serving `bpmchanger.com` through Worker `bpm-changer` and map it to editable source. Provide the exact repository owner/name and readable commit SHA (plus the relevant branch/ref if needed for access), or, if the source is held as a sealed Shipsite version, the production version ID and its corresponding editable source snapshot pinned for the follow-up task. The supplied source must include the `/` route, the existing comparison table, and the connected audio tool so the follow-up can locate the table and verify the actual local-audio, pitch-preserving preview, and section-selection controls. The workflow, default-branch HEAD, and an unresolved change identifier are not substitutes for this mapping.

## Pending homepage optimization

The optimization remains pending and requires a subsequent implementation plan against verified production source. Replace only the existing comparison table with these English sections, in order:

1. Which setting matches your metronome?
2. Set a target BPM or a speed percentage
3. When you only need to change one section

Use “bpm changer online” and “bpm changer” naturally. Explain that taking the same track from 120 to 96 BPM equals 80% speed. Using the actual homepage controls, guide visitors to select a local audio file, enter the starting and target BPM, preview with pitch preserved, and select a section when only part of the track needs changing. Preserve everything else, including the title, routes, other English content, tool behavior, tracking, existing plan-contract prices, and pending corrections including `0.75x`. Add no offers or prices and retain the existing deployment target. This discovery artifact is not the homepage fix.
