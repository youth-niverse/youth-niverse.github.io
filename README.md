# Youth-niverse: a shared universe for youth workers and AI

**Live site:** https://luleviktihomir49-ops.github.io/youth-niverse/

An international, free platform where youth workers share educational resources and good practices, read the project guide, discover AI tools and talk to each other.

**Sections**

| Section | What people can do |
|---|---|
| Home | See what the platform is for, with a live wall of the latest posts |
| Resources | Upload, publish, search, filter and download materials (files up to 50 MB, or links) |
| Guide | Read *AI Guide for Youth Organizations* chapter by chapter, download the PDF, read six extra case studies |
| AI tools | Browse 39 AI tools by category, recommend (vote), add new tools with practical uses |
| Community | Start discussions (questions, good practices, ideas, opportunities, introductions), reply, like |
| Gallery | Photos from the mobility and project activities; members add albums |
| About | Purpose, how we built it with AI, how it keeps growing, community rules |

Members also get a profile, can report content, and moderators get a moderation page.

## How it works

- **Website:** React + Vite, a static site hosted for free on GitHub Pages (`gh-pages` branch). Mobile-first, keyboard accessible, readable typography (Atkinson Hyperlegible).
- **Database, accounts and file storage:** [Supabase](https://supabase.com) (free plan). All permissions are enforced in the database with row-level security (`supabase/schema.sql`): everyone can read, members can add, only the author or a moderator can change or delete.
- **Preview mode:** until Supabase is connected, the site runs in preview mode and saves everything only in the visitor's own browser. A yellow bar says so.

## Connect the shared database (about 10 minutes, once)

1. Create a free account at [supabase.com](https://supabase.com) and a **New project** (choose a region in Europe). Wait until it is ready.
2. Open **SQL Editor → New query**, paste the whole content of [`supabase/setup.sql`](supabase/setup.sql) and click **Run**. This creates the tables, the security rules, the file storage and the starter content.
3. Open **Authentication → URL Configuration**:
   - **Site URL:** the address of the website, `https://luleviktihomir49-ops.github.io/youth-niverse/`
   - **Redirect URLs:** add the same address.
4. Open **Authentication → Sign In / Providers → Email**. The free plan can only send a few emails per hour. For a smooth start, turn **Confirm email** off (people can join immediately), or connect your own email service under **Authentication → Emails → SMTP settings**.
5. Open **Project Settings → API Keys** (or the **Connect** button) and copy the **Project URL** and the **publishable** key (or the legacy **anon public** key). Paste them into [`public/config.js`](public/config.js):
   ```js
   supabaseUrl: 'https://xxxx.supabase.co',
   supabaseKey: 'sb_publishable_...',
   ```
   These two values are meant to be public. **Never** paste the `service_role` or secret key anywhere in this project.
6. Publish the change: `git commit -am "Connect database" && git push && npm run deploy`. The site updates in about a minute and the yellow preview bar disappears.
7. Create your own account on the website, then make yourself an admin in the SQL Editor:
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.org');
   ```
   Admins and moderators (`role = 'moderator'`) can delete any content and see reports at `#/moderation`.

## Updating content

| What | How |
|---|---|
| Guide text | Edit `src/data/project-guide.js` (Markdown). The PDF is `public/materials/ai-guide-for-youth-organizations.pdf`. |
| Extra case studies | `src/data/guide.js` |
| Printable materials | Edit `materials-src/*.md`, then `npm run materials` (needs Google Chrome on macOS) and `npm run seed:sql` |
| Project photos | Put photos in `photos/` (name the team photo `team.jpg`), run `npm run photos`, edit captions in `src/data/photos.js`, run `npm run seed:sql`, then run the new photo lines from `supabase/setup.sql` in the SQL Editor |
| Starter AI tools / welcome threads | `src/data/seed.js`, then `npm run seed:sql` |
| Name, tagline, contact | `public/config.js` |

Everything members add through the website lives in Supabase and needs no code changes.

## Run it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

## Keeping it alive after the project

- Hosting costs nothing: GitHub Pages and the Supabase free plan.
- Free Supabase projects pause after about a week without visits (you can restore a paused project from the Supabase dashboard). The **Keep database awake** workflow in [`deploy/`](deploy/README.md) pings it every 3 days once you switch it on. GitHub turns off scheduled workflows in repositories with no commits for 60 days; if that happens, re-enable it under **Actions**.
- Publishing updates: `npm run deploy` builds the site and pushes it to the `gh-pages` branch. To deploy automatically on every push instead, see [`deploy/README.md`](deploy/README.md).
- The code is open: other organisations can fork it, translate it and run their own version.

## How it was built

The platform was built with Claude Code, an AI coding agent, from the project brief: design, code, database security rules, the conversion of the project guide into web chapters, the tools directory and the printable materials. People set the brief, wrote the guide, made the decisions and test the result. See the *How we built it with AI* section on the About page.

Starter materials are licensed CC BY-SA 4.0. Content added by members belongs to its authors.
