# anezium.me

Personal website and devlog for [Anezium](https://github.com/Anezium), built with Astro and Markdown.

## Updating content

- **Current status / stats**: edit `src/data/site.ts`.
- **Add or edit a project**: edit `src/data/projects.ts`.
- **Publish a new blog post**: add a `.md` file to `src/content/blog/` with `title`, `date`, `category` (`psvita` | `rokid` | `reverse`), `readTime`, and `excerpt` in front-matter. The newest post automatically appears in the homepage banner.

## Local commands

```bash
npm install
npm run dev
npm run build
```

Pushing to `master` builds and deploys automatically to `https://anezium.me` via GitHub Actions.
