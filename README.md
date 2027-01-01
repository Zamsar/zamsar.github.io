# zamsar.github.io

Source for <https://zamsar.github.io>, a Jekyll blog with its own layouts and styles. GitHub Pages rebuilds the site on every push to `main`.

## Write a post

Add a file named `_posts/YYYY-MM-DD-some-title.md`:

```markdown
---
title: Some title
description: One line, shown on the home page and in search results.
tags: [azure]
---

Post body in Markdown.
```

It is published at `/posts/some-title/`. Posts dated in the future are left out of the build until a push on or after that date. Files in `_drafts/` are not published, but anyone can read them in this repo while it is public.

## Preview locally

Needs Ruby and Bundler.

```sh
bundle install
bundle exec jekyll serve --drafts
```

Then open <http://localhost:4000>.
