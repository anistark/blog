---
layout: post
title: Push a folder into a git repo without cloning it
excerpt: You have a folder, and you want it at one path in a repository, as one commit. Cloning 300 MB of Linux kernel to do that is silly. A git commit is a tree of trees, so all you need are the folder listings on the way to your path. That's soru, a small Rust CLI. Here's how it works, what it downloads, and where it stops.
date: 2026-12-19
updatedDate: 2026-12-19
featuredImage: /images/posts/soru-cover.png
socialImage: /images/posts/soru-cover-og.jpg
draft: false
tags:
  - post
  - build
  - git
  - rust
  - cli
  - devtools
  - open-source
  - ci-cd
  - monorepo
  - agents
  - mcp
---

Here's a job that sounds like it should take a second. You have a folder, and you want it to end up at `data/reports` in some git repository. Not the whole repo. Just that folder, at that path, as one commit.

The usual way is to clone the repository, copy the folder in, commit and push. For a small repo, that's fine. For a big one, it's silly. If the repository is the Linux kernel, `git clone --depth=1` downloads 301 MB and takes over two minutes on my connection. All of that to change one folder.

So I built [soru](https://github.com/anistark/soru). It does the same job after downloading 25 KB.

{% githubCard "anistark/soru" %}

This post is the how and the why: the one idea it rests on, what it actually downloads, and where it stops. soru is at **v0.9.1** as I write this, and every number below is from that version.

## How I got here

I was trying to work out how an AI agent running in a throwaway sandbox could hand its output back. (I wrote about that kind of sandbox in [Give your agent a sandbox](/give-your-agent-a-sandbox/).)

The agent produces one folder: a report, generated docs, some data. That folder belongs in a repository that might be huge. The sandbox disappears afterwards, so a full clone is pure waste. And whatever replaces the clone has to be safe. The agent must never overwrite someone else's change.

The obvious fixes didn't quite get there:

- **A shallow clone** still downloads every file in the tip commit.
- **A blobless, sparse clone** gets close. But it's a lot of `.git` ceremony to set up and tear down, and it still fetches every folder listing.
- **A host's API**, like GitHub's contents API, works for a file or two. But only on that host, and it gets awkward for a whole folder.

What I wanted was one command that works against any git host and downloads only what the push actually needs.

## A commit is a tree of trees

Git doesn't store a commit as a pile of files. A commit points to a **tree**, which is a folder listing: names, modes, and the hash of each entry. Each entry is either a file (a blob) or another tree. Every object is addressed by its hash.

So if you want to replace `data/reports`, you don't need the repository's files at all. You need the trees on the path to it: the root, `data`, and `data/reports`.

You build your folder into a new tree. You write a new `data` tree that points at it. You write a new root tree that points at the new `data`. Then you put a commit on top. Every other entry in those trees is just a hash, and the object behind it already lives on the server.

![An animation of a commit as a tree of trees. The trees on the path to data/reports are rewritten, and every other entry is shared with the old commit by hash](/images/posts/soru-git-path.gif)
*Three trees are rewritten. Everything else is a hash that's already upstream.*

That's the whole idea. The new commit references millions of existing objects by hash and sends only the handful that are new.

## One command

```sh
soru push ./reports owner/repo@main:data/reports
```

That reads as: push my `./reports` folder to `owner/repo`, branch `main`, at `data/reports`. The target is always the same shape:

```text
<remote>[@<branch>]:<path>
```

`owner/repo` expands to GitHub. Any git URL works too: SSH, HTTPS, GitLab, Codeberg, a self-hosted server, or a repo on disk. Leave out `@<branch>` and you get the remote's default branch.

Behind that one line, soru does four things:

1. **Fetches** the tip of the branch into a temporary bare repository, without file contents.
2. **Hashes** your folder into a tree, the same way `git add` would. `.gitignore`, the executable bit, symlinks, `.gitattributes` and Git LFS pointers are all handled.
3. **Grafts** that tree in at the path and makes one commit on top of the tip.
4. **Pushes** it as a compare-and-swap. The push only lands if the branch is still at the commit soru built on.

A push prints what changed and where it went. This is the example from soru's README:

```text
soru: pushed 1dcc2abe268f to main:data/reports (on top of ebb101e4c75e)
  2 added
  https://github.com/<username>/<repo>/tree/main/data/reports
```

## It never overwrites what it hasn't seen

Step 4 is the part I care about most. An agent or a CI job pushing into a shared repository is only okay if it can't quietly clobber someone.

Every push is fast-forward only. So if someone pushed while soru was working, the push is rejected, and soru looks at what they changed:

- **They changed another path.** soru rebuilds its commit on the new tip and tries again, up to 3 times.
- **They changed your path.** soru stops with exit code 3, lists their changes, and pushes nothing.

It never force pushes. There's no flag to make it.

## Two engines

soru has two ways of talking to a remote.

- **`git`** (the default) drives the `git` on your machine. It fetches the tip commit and every folder listing in it, but no file contents.
- **`native`** (`--engine native`) is built into soru on top of [gitoxide](https://github.com/GitoxideLabs/gitoxide), so it doesn't need git installed at all. It fetches only the folder listings on the way to your path, one level at a time.

![An animation comparing the two engines on the same repository. The git engine downloads every folder listing, the native engine only the ones on the path](/images/posts/soru-engines.gif)

Here's what that means for pushing a new folder into `drivers/gpu/drm/i915/display` in the Linux kernel, which has 97,399 files:

| How | Downloaded | Time |
| --- | --- | --- |
| `git clone --depth=1` | <span class="databar" style="--share: 100%">301 MB</span> | <span class="databar" style="--share: 100%">139 s</span> |
| soru (git engine) | <span class="databar" style="--share: 1.03%">3.1 MB</span> | <span class="databar" style="--share: 1.51%">2.1 s</span> |
| soru (native engine) | <span class="databar" style="--share: 0.0083%">25 KB</span> | <span class="databar" style="--share: 2.59%">3.6 s</span> |

The bars in each column are to scale, except the 25 KB one. To scale it would be far thinner than a pixel, so it's drawn one pixel wide. The soru times are for `push --dry-run`, which does everything except the upload.

Look at the last two rows. The native engine downloads a hundredth of the bytes and is still slower. That's because it makes one round trip per folder level, and on a fast connection the round trips cost more than the bytes. On a slow link, or in a monorepo whose folder listings add up to hundreds of megabytes, the bytes win.

The nice property of the native engine is what its download depends on. Not the size of the repository. Only the folders on the way to your path. Here's the Linux kernel again, this time going down one of the deepest paths it has:

<figure class="zoombars">
<div class="zoombars-row is-whole">
<span class="zoombars-label"><code>--engine git</code></span>
<span class="zoombars-value">3 MB</span>
<span class="zoombars-track" style="--share: 0.5%"><span class="zoombars-bar zoombars-whole"><span class="zoombars-part"></span></span><span class="zoombars-ring"></span></span>
</div>
<div class="zoombars-row" aria-hidden="true">
<span class="zoombars-lens"><span class="zoombars-cone"></span><svg class="zoombars-rays"><line x1="-7.5" y1="2" x2="0" y2="100%" /><line x1="10.5" y1="2" x2="100%" y2="100%" /></svg><span class="zoombars-times"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8" /><line x1="21" x2="16.65" y1="21" y2="16.65" /><line x1="11" x2="11" y1="8" y2="14" /><line x1="8" x2="14" y1="11" y2="11" /></svg>200×</span></span>
</div>
<div class="zoombars-zoom">
<div class="zoombars-row is-head">
<span class="zoombars-label"><code>--engine native</code></span>
</div>
<div class="zoombars-row">
<span class="zoombars-label">Depth 1</span>
<span class="zoombars-value">2.6 KB</span>
<span class="zoombars-track"><span class="zoombars-bar" style="--share: 16.9%"></span></span>
</div>
<div class="zoombars-row">
<span class="zoombars-label">Depth 2</span>
<span class="zoombars-value">6.4 KB</span>
<span class="zoombars-track"><span class="zoombars-bar" style="--share: 41.7%"></span></span>
</div>
<div class="zoombars-row">
<span class="zoombars-label">Depth 5</span>
<span class="zoombars-value">11.9 KB</span>
<span class="zoombars-track"><span class="zoombars-bar" style="--share: 77.6%"></span></span>
</div>
<div class="zoombars-row">
<span class="zoombars-label">Depth 10</span>
<span class="zoombars-value">15.3 KB</span>
<span class="zoombars-track"><span class="zoombars-bar" style="--share: 100%"></span></span>
</div>
</div>
</figure>

The top bar is the git engine, to scale: 3 MB, whatever the depth. The sliver at its left end is the most the native engine downloads here, 15.3 KB at depth 10. Below it, that sliver is magnified 200 times, which is what it takes to see it grow with the path.

Each bar is a new folder pushed at depth 1, 2, 5 or 10 along this path:

```text
drivers/gpu/drm/amd/display/dc/dml2_0/dml21/src
```

Now compare that with the table above. Depth 10 here costs 15.3 KB. Depth 6 there cost 25 KB. That one went through `i915` and `i915/display`, two folders with long listings. So it isn't depth alone. It's how many folders are on the way, and how long each one's listing is.

## Using it

Install it with cargo (Rust 1.95 or newer):

```sh
cargo install soru
```

Or grab a prebuilt binary for macOS or Linux with `cargo binstall soru`, or from the [releases page](https://github.com/anistark/soru/releases/latest).

Before your first push, run `soru doctor`. It checks your setup against the repository: git, your identity, credentials, the branch, whether the host supports filtered fetches, whether you're allowed to push. It only looks. It never pushes anything.

```sh
soru doctor owner/repo@main:data/reports
```

Then see what a push would change, and push:

```sh
soru push --dry-run ./reports owner/repo@main:data/reports
soru push ./reports owner/repo@main:data/reports
```

![A terminal recording of soru doctor, a dry run, a push and soru status](/images/posts/soru-terminal.gif)
*Recorded against a local repository behind a stand-in address, `git.example.com`. The output is soru's own.*

### Replace, overlay or add

By default the folder **replaces** what's at the path. So files you deleted locally get deleted upstream too. soru asks first if that's more than 10 files.

Two other modes, for when that's not what you want:

- `--mode overlay` only adds and updates. It never deletes.
- `--mode add` only creates the path, and refuses if anything is already there.

### Keeping a folder in sync

After the first push or pull, soru remembers the target in a `.soru/` folder (never pushed). From then on it's just:

```sh
soru status     # what you'd push, what you'd pull, any conflicts
soru push       # send your changes
soru pull       # take upstream's changes, keep yours
```

Every file is compared three ways: your copy, what you last synced, and upstream. That's how soru tells _"you deleted this"_ from _"someone else added this"_.

If you both changed the same file differently, that's a conflict, and the push stops with exit code 3. `soru pull --merge` merges text files with conflict markers, like git does. Resolve, then push again.

### Protected branches and review

If `main` is protected, push to a branch and open a pull request in one go:

```sh
soru push --pr ./reports owner/repo@main:data/reports
```

That uses the host's own CLI: `gh` for GitHub, `glab` for GitLab, `tea` for Forgejo and Gitea. Run it again and it updates the same branch and the same pull request. `--branch <name>` pushes to a branch without opening anything.

## In CI and agents

This is where it started, so it gets some love.

**`--json`** prints one JSON object with a stable shape, for success and failure alike. It never asks a question. A failure looks like this (again, the README's example):

```json
{"ok":false,"command":"push","error":{"code":"conflict","exit":3,"message":"conflict: docs changed on main since …","details":["M  docs/index.html"],"hint":"bring those changes into your folder, then push again"}}
```

`error.code` is stable, so a script or an agent can branch on `conflict`, `protected-branch`, `auth` and so on. And each code belongs to one of five exit codes:

| Exit | Meaning |
| --- | --- |
| 0 | Pushed, or nothing to push |
| 1 | Error: network, git missing, a refused deletion, anything unexpected |
| 2 | Usage error: bad arguments or target |
| 3 | Conflict: changed on both sides, or the path exists in `add` mode |
| 4 | The host refused: auth, permissions, a protected branch |

**A GitHub Action**, for publishing a folder into another repository from a workflow:

{% raw %}
```yaml
- uses: anistark/soru@v0.9.1
  with:
    folder: site
    target: owner/docs@main:soru
    token: ${{ secrets.DOCS_TOKEN }}
```
{% endraw %}

**An MCP server**, so an agent can push, pull and check a folder as tools:

```sh
claude mcp add soru -- soru mcp
```

The tools never ask questions either. A push that would delete more than 10 files needs an explicit `yes: true`.

## Things that bite

### Your host has to support filtered fetches

The whole trick depends on asking the server for trees without blobs. GitHub supports that, and that's where the numbers above come from. `soru doctor` tells you whether your host does. If it doesn't, soru warns you and downloads one full snapshot instead. It still works. It just isn't small anymore.

### The native engine doesn't read your git config

It doesn't use credential helpers or `url.<base>.insteadOf` rewrites. HTTPS credentials come from `SORU_TOKEN`, then the host's usual variable (`GH_TOKEN`, `GITLAB_TOKEN` and friends), then the login of `gh` or `glab` if they're installed. And `pull --merge` and `--sign` still need git on the machine.

### Rules above your folder aren't read

`.gitattributes` files inside your folder apply. Ones above it, say at the repository root, don't, because reading them would mean downloading files outside the folder. soru notes it when there are any.

### No SHA-256 repositories yet

soru says so and stops.

## Where it's at

soru is at 0.9, the release candidate for 1.0. The commands, flags, JSON output, exit codes and MCP tools are frozen now. So if something there should change, it needs to come up before 1.0.

It works for me. What I don't know yet is whether it's useful to anyone else, or where it breaks. If you try it, on your host, a big repo, a CI job or an agent, I'd love to hear how it went. Including _"wouldn't use it, because..."_. An [issue on GitHub](https://github.com/anistark/soru/issues) works.

The part I'd carry out of this, soru or not: **when a job feels like it needs the whole repository, check what it actually reads.** A push to `data/reports` reads three trees. Git was already built to share the rest by hash. All soru does is not download what it was never going to look at.

---

#### Links:

- soru Repo: [github.com/anistark/soru](https://github.com/anistark/soru)
- soru Docs: [anistark.github.io/soru](https://anistark.github.io/soru/)
- crates.io: [crates.io/crates/soru](https://crates.io/crates/soru)

_Vanish here. Appear there._ 👋
