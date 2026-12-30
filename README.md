# Week 11 Task Board

This is the Task Board for Week 11 of SFWE475 Advanced Web Programming. Sign in as Amina and you'll see tasks from Web App and Study Plan. Sign in as Ben and you'll see his projects instead. PostgreSQL stores the tasks, password hashes, and sessions.

## Run it locally

Start Docker Desktop and run these commands in PowerShell from the project folder. Use a fresh lab database because the seed script replaces the users, projects, and tasks with the demo data.

```powershell
npm install
Copy-Item .env.example .env
docker compose up -d --wait
docker compose exec db pg_isready -U postgres -d taskboard
```

Once PostgreSQL reports that it is accepting connections, apply the migrations and seed the demo accounts.

```powershell
docker compose exec db psql -U postgres -d taskboard -v ON_ERROR_STOP=1 -f /db/migrations/001_create_users.sql -f /db/migrations/002_create_projects.sql -f /db/migrations/003_create_tasks.sql -f /db/migrations/004_add_due_date.sql -f /db/migrations/005_add_password_hash.sql -f /db/migrations/006_create_sessions.sql -f /db/seed.sql -f /db/seed_auth.sql
npx prisma generate
npm run dev
```

Sign in at [localhost:3000/login](http://localhost:3000/login) with one of these demo accounts.

| Email | Password | Projects |
| --- | --- | --- |
| amina@example.com | `password1` | Web App, Study Plan |
| ben@example.com | `password2` | Lab 9, Someday |
| chloe@example.com | `password3` | None |

The [lab notes](LAB-NOTES.md) cover what happened in each check, where the OWASP risks show up in the code, and what the app still needs.
