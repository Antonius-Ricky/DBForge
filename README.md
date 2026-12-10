# DBForge

<<<<<<< HEAD
MariaDB SQL practice for: 5 stages × 20 lab-style questions on the lab ERD
(MsCustomer, MsStaff, MsWallet, TransactionHeader, TransactionDetail), graded out of 100 in the browser.
=======
SQL practice: 5 stages × 20 questions, SQL Server syntax, graded out of 100 in the browser.
>>>>>>> e88e842d01517c6911a2d13e091a189de679acde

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
- A stage score of 70+ unlocks the next stage. No question uses HAVING; the lab practice questions are in stages 3 and 4.
- The profile page shows stage bests, run history, topic mastery and recent answers.

## Study material
The **Study** button opens 13 topics: the 7 main query types plus LIKE, IN, JOIN, text functions, date and number functions, and GROUP BY.
Each has an explanation, syntax, examples from easy to hard with their real results, and one exercise. Content is in `js/lessons.js`.

## Scoring (per question)
| Part | Points |
|---|---|
| Query runs | 20 |
| Right columns / target table / view | 25 |
| Right rows or final table state | 40 |
| Requirements: column names, view/constraint names, UNION vs UNION ALL, ORDER BY, the keywords listed in `(…)` | 15 |

Writing ADD column and ADD CONSTRAINT in one ALTER TABLE is marked as half done, because the lab's older MariaDB does not run them together.

## MariaDB emulation
The engine is SQLite (sql.js) adjusted to behave like the older MariaDB in the lab. It covers LIMIT, CONCAT, REPLACE, LIKE without case sensitivity, date functions
(YEAR, MONTHNAME, QUARTER, DATE_FORMAT, DATE_ADD, TIMESTAMPDIFF…), `/` giving decimals, backticks, multi-table UPDATE/DELETE with JOIN, and
ALTER TABLE ADD / MODIFY / CHANGE / DROP / ADD CONSTRAINT (CHECK, FOREIGN KEY with ON DELETE CASCADE). It also rejects what MariaDB rejects:
TOP, `DELETE table WHERE` without FROM, ALTER COLUMN type changes, RENAME COLUMN, aliases in WHERE, derived tables without an alias, error 1093, missing `;`.
Unusual syntax may still behave differently from real MariaDB.

## Files
- `js/questions/stage1.js` … `stage5.js`: questions (`[English, Indonesian]` text, `keys` = the exam keyword list)
- `js/data.js`: sample data · `js/engine.js`: MariaDB emulation · `js/grader.js`: scoring · `js/app.js`: UI
- `api/`: Vercel functions (`auth.js`, `user.js`, shared `_lib.js`) · `dev-server.js`: local server
- `test/verify.js`: `npm test` checks every model answer scores 100, common mistakes score less, and alternative answers are accepted
