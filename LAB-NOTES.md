# Week 11 lab notes

I started with a fresh PostgreSQL 18 database and loaded the lab's demo data.

## Checks

| Step | Check | Expected | Result |
| --- | --- | --- | --- |
| 6.1 | Open the task list while logged out | Login page | The list and the task detail page both sent me to `/login`. |
| 6.2 | Try a wrong password | One generic message | A wrong password and an unknown email both showed “Email or password is incorrect.” |
| 6.3 | Open Ben's task while signed in as Amina | Not Found | Chrome showed the Not Found page for Ben's task. |
| 6.4 | Check whether Amina can update Ben's task | The task stays unchanged | The repository changed zero rows. Ben's task still had `done = false` in PostgreSQL. |
| 6.5 | Check whether Amina can add a task to Ben's project | No task is created | The repository returned `null`. PostgreSQL found zero rows with the test title. |
| 6.6 | Go back after logging out | Login page | Back landed on `/login`. The cookie and its matching session row were gone. |

I ran steps 6.4 and 6.5 against the task repository and used Chrome for the other four. Amina had six tasks across two pages, and Ben had two on one page. Chloe's task list and project dropdown were both empty. I also used Amina's forms to add a task and mark it done.

## Where the OWASP risks show up

| OWASP 2025 risk | Where it shows up in the code |
| --- | --- |
| A01 Broken Access Control | `lib/repositories/tasks.ts` checks who owns the project behind each task. `lib/repositories/projects.ts` fills the picker with the signed-in user's projects. |
| A04 Cryptographic Failures | `db/seed_auth.sql` saves bcrypt hashes in `password_hash`. `lib/auth.ts` uses bcrypt to check the submitted password. |
| A07 Authentication Failures | `lib/auth.ts` gives the same error for an unknown email and a wrong password, sets an HttpOnly and SameSite cookie, and checks session expiry on the server. Logout removes the session row. |
| A10 Mishandling of Exceptional Conditions | `app/tasks/actions.ts` returns an error when a task is missing or a project is unavailable. `lib/errors.ts` turns database errors into messages the form can show. |

Risk names from the [OWASP Top 10 for 2025](https://owasp.org/Top10/2025/).

## Checklist

- [x] Passwords are stored as bcrypt hashes.
- [x] Wrong passwords and unknown emails show the same message.
- [x] The session cookie is HttpOnly and SameSite. Logout deletes its database row.
- [x] The task pages and actions check the signed-in user on the server.
- [x] Task and project queries are scoped to the signed-in owner.
- [x] The six check outcomes are recorded above, including the two repository checks.
- [x] TypeScript checks and the production build pass.

## Reflection

**Why does the action need its own login check?**

I can leave the task page open until my session expires. When I eventually submit the form, the action needs to check my session before it changes anything.

**What does putting the owner in the query protect?**

If Amina opens a link to Ben's task, the query checks both the task number and who owns its project. Checking the owner on writes also keeps her updates and new tasks inside her own projects.

**Which risk is still open?**

A07 is still open because the login form lets someone keep trying passwords. A retry limit would slow those guesses down.
