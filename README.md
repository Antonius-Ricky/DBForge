# DBForge

MariaDB SQL practice in two sections:
- **The Anvil:** 5 stages × 20 questions on a wallet-shop database
  (MsCustomer, MsStaff, MsWallet, TransactionHeader, TransactionDetail), graded out of 100 in the browser, plus study material.
- **The Crucible:** in-depth topics with visual explanations, exercises, and a full practice test.

## Run locally
- **Quick, no account:** double-click `index.html`. You play as a guest and progress stays in this browser.
- **With accounts:** `npm install`, then `npm run dev` and open http://localhost:3000. Accounts are stored in `.data/` on your computer.

## Deploy to Vercel
1. Push this folder to GitHub and import it in Vercel (no build step, no framework).
2. In the project's **Storage** tab, create a **Blob** store with **private** access and connect it. This adds the store's variables (`BLOB_STORE_ID` or `BLOB_READ_WRITE_TOKEN`) automatically.
3. In **Settings → Environment Variables**, add `AUTH_SECRET`: a random string of 32+ characters
   (for example the output of `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
   Keep it secret and never change it: it signs sessions and names the stored files.
4. Redeploy.

Accounts and progress are stored as JSON documents in the Blob store, under file names derived from the username with `AUTH_SECRET`.
If you only have a public Blob store, set `BLOB_ACCESS=public`. File names still can't be guessed, but private access is safer.

### Login security
- Passwords are hashed with scrypt; sessions are signed, HttpOnly, SameSite cookies (30 days).
- 5 wrong passwords lock the account for 15 minutes, doubling up to 24 hours; while locked, even the right password is refused.
- Per-network limits on sign-in and sign-up. They are held per server instance, so the account lockout is the main protection.
- Unknown usernames take as long to reject as wrong passwords, so names can't be probed.

## When progress is uploaded
Each upload is one Vercel Blob "advanced operation" (Hobby: 2,000 per month), so uploads are batched:
at once when a stage is finished or progress is reset, when the tab is hidden or closed (at most once a minute),
and otherwise 3 minutes after a change. The browser saves instantly, and anything not yet uploaded is sent on the next visit.
Typed drafts stay on the device until the next upload. The admin dashboard can therefore be a few minutes behind.

## Admin dashboard
1. Create your account in the app first.
2. Set the environment variable `ADMIN_USERNAMES` to your username (several: `name1,name2`) and redeploy.
   Locally in PowerShell: `$env:ADMIN_USERNAMES="yourname"; npm run dev`.

An **Admin** button then appears in the top bar: analytics, every account's progress, and a preview of all questions.
Listed admin names cannot be signed up again. Admins are left out of the analytics. Scores are graded in each user's browser,
so treat them as practice data, not as proof of marks.

## Playing
- **Ctrl+Enter**: strike (grade). **Ctrl+Shift+Enter**: test run without grading.
- Each hint costs 5 points. After you open the model answer, retries no longer change that question's score.
- A stage score of 70+ unlocks the next stage. No Anvil question uses HAVING.
- The profile page shows stage bests, run history, topic mastery and recent answers.

## Study material
The **Study** button opens 13 topics: the 7 main query types plus LIKE, IN, JOIN, text functions, date and number functions, and GROUP BY.
Each has an explanation, syntax, examples from easy to hard with their real results, and one exercise. Content is in `js/lessons.js`.

## The Crucible
Switch sections with **The Anvil / The Crucible** in the top bar. The Crucible has 9 topics: complex joins, aggregate functions,
subqueries, stored procedures, stored functions, triggers, transaction management, concurrency control, and indexes. Each topic page explains the idea
with worked examples run on real sample data, plus interactive visuals: INNER vs LEFT JOIN links, GROUP BY colouring, the order a
query runs in, subquery steps, a correlated-subquery trace, a trigger timeline, a money-transfer simulator with power failure,
a schedule checker that draws the dependency graph of any schedule you type, 2PL vs Strict 2PL lock phases, and an index lookup.

Each topic ends with practice questions:
- **Case-study queries** are graded like the Anvil, with your result compared row by row against the expected output.
- **Multiple choice** shows the right answer and why.
- **Theory essays** are scored by key points found in your answer. The score is an estimate: tick or untick the key points to match
  what you really covered, then compare with the model answer.

**Trial by Fire** is a full practice test drawn at random from the topics: Theory 40% (4 short essays × 5 points, 2 long essays × 10 points)
and Case study 60% (6 queries × 10 points). Answers are checked when you submit; the last 20 results are kept with your progress.
The Crucible uses two sample databases: a company (Employee, Department, Dept_Locations, Project, Works_On, Dependent) and a store
(Customers, Products, Orders). HAVING is used here on purpose.

## Scoring (per question)
| Part | Points |
|---|---|
| Query runs | 20 |
| Right columns / target table / view | 25 |
| Right rows or final table state | 40 |
| Requirements: column names, view/constraint names, UNION vs UNION ALL, ORDER BY, the keywords listed in `(…)` | 15 |

Writing ADD column and ADD CONSTRAINT in one ALTER TABLE is marked as half done, because older MariaDB versions do not run them together.

## MariaDB emulation
The engine is SQLite (sql.js) adjusted to behave like older MariaDB versions. It covers LIMIT, CONCAT, REPLACE, LIKE without case sensitivity, date functions
(YEAR, MONTHNAME, QUARTER, DATE_FORMAT, DATE_ADD, TIMESTAMPDIFF…), `/` giving decimals, backticks, multi-table UPDATE/DELETE with JOIN, and
ALTER TABLE ADD / MODIFY / CHANGE / DROP / ADD CONSTRAINT (CHECK, FOREIGN KEY with ON DELETE CASCADE). It also rejects what MariaDB rejects:
TOP, `DELETE table WHERE` without FROM, ALTER COLUMN type changes, RENAME COLUMN, aliases in WHERE, derived tables without an alias, error 1093, missing `;`.
Unusual syntax may still behave differently from real MariaDB.

## Files
- `js/questions/stage1.js` … `stage5.js`: questions (`[English, Indonesian]` text, `keys` = the keyword list shown after the task)
- `js/data.js`: Anvil sample data · `js/data-crucible.js`: Crucible sample data · `js/engine.js`: MariaDB emulation · `js/grader.js`: scoring · `js/app.js`: UI
- `js/crucible.js`: Crucible topics, exercises and the Trial by Fire pools · `js/crucible-ui.js`: Crucible pages and visuals
- `api/`: Vercel functions (`auth.js`, `user.js`, shared `_lib.js`) · `dev-server.js`: local server
- `test/verify.js`: `npm test` checks every model answer scores 100, common mistakes score less, and alternative answers are accepted; for the Crucible, every query reference scores 100, every example and visual runs, and every model essay earns all its key points
