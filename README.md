# DBForge

SQL practice for COMP6799 Database Technology: 5 stages × 20 questions, SQL Server syntax, graded out of 100 in the browser.

## Use
Double-click `index.html`. No install, server or internet needed. Progress is saved in the browser (localStorage).

- **Ctrl+Enter**: strike (submit and grade)
- **Ctrl+Shift+Enter**: test run (see your result without grading)
- Each hint costs 5 points. After you open the model answer, retries no longer change that question's score.
- A stage score of 70+ unlocks the next stage. Rank goes up with each cleared stage; 90+ on all five gives Master Smith.

## Scoring (per question)
| Part | Points |
|---|---|
| Query runs | 20 |
| Right columns / target table / view | 25 |
| Right rows or final table state | 40 |
| Requirements (UNION vs UNION ALL, ORDER BY, column names, view name) | 15 |

## Files
- `js/questions/stage1.js` … `stage5.js`: the questions (text is `[English, Indonesian]`)
- `js/data.js`: sample tables
- `js/engine.js`: SQL Server syntax on top of SQLite (sql.js)
- `js/grader.js`: scoring and feedback
- `test/verify.js`: `node test/verify.js` checks that every model answer scores 100 and that common mistakes score less

The engine is an emulation: it supports the syntax these exercises need (TOP, `+` for strings, LEN, YEAR, ALTER COLUMN, DROP COLUMN, `+=`, CONVERT…) and rejects non-SQL Server syntax such as LIMIT, MODIFY and `||`. Unusual syntax may behave differently from real SQL Server.
# DBForge
