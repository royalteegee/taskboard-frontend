# DevOps Taskboard: Frontend 🖥️

A multi-page **React + Vite** site for the DevOps Taskboard, served by Vite's preview server (`npm run preview`) in production.
It's deployed to AWS EC2 by GitHub Actions. The server itself is built by Terraform in the **taskboard-infra** repo.

## Pages

| Route | What it shows |
|---|---|
| `/` | Landing page |
| `/dashboard` | Stats, completion ring, breakdowns, recent activity, "up next" |
| `/board` | Kanban board (drag & drop), search and filters |
| `/tasks/:id` | Task detail: edit, change status, delete |
| `/pipeline` | The running backend container (its ID changes on every deploy), plus the CI/CD + Terraform overview |
| `/status` | Live endpoint checks with response times |

## Project structure

```
taskboard-frontend/
├── src/
│   ├── pages/          # one file per route
│   ├── components/     # Layout, TaskCard, TaskForm, ui.jsx
│   ├── context/        # shared tasks state + toasts
│   └── lib/            # api client, constants, helpers (+ tests)
├── Dockerfile          # one stage: npm install -> npm run build -> npm run preview
└── .github/workflows/deploy.yml
```

## Run locally

Start the backend first (see the taskboard-backend repo), then:

```bash
npm install
cp .env.example .env
npm run dev      # http://localhost:5173
npm test         # Vitest
npm run build    # production build into dist/
```

The app always calls **relative** `/api/...` URLs:
- **Locally**, Vite's dev server forwards `/api` to `BACKEND_URL` from this repo's `.env`.
- **On EC2**, `vite preview` does the same, using `BACKEND_URL` from the server's `.env`.

So there's no CORS to configure and no API URL baked into the build.

## Where settings come from

| Setting | When it's read | Where it's set |
|---|---|---|
| `BACKEND_URL`, `PORT` | When the server starts (runtime) | `.env` file. On EC2: `/home/ubuntu/taskboard-frontend/.env`, passed with `docker run --env-file` |

### The .env file on the EC2 server

Terraform writes it when it creates the instance (`user_data` in `terraform/resource/ec2.tf`):

```
# /home/ubuntu/taskboard-frontend/.env
BACKEND_URL=http://taskboard-backend:5000
PORT=3000
```

The deploy runs `-p 80:3000`, so `PORT` must be 3000 and the site is `http://<instance-ip>`. To change a value, edit `user_data` and `terraform apply`. That replaces the instance (new IP), so update the `EC2_HOST` secret afterwards.

## CI/CD (`.github/workflows/deploy.yml`)

| Trigger | What runs |
|---|---|
| Pull request | `npm ci` + tests + `npm run build` |
| Push to `main` | test → build image tagged with the commit SHA → push to **ECR** → SSH deploy on port 80 → smoke test |
| Run workflow + `image_tag` | **Rollback** to an existing image |

Required GitHub settings are listed in the taskboard-infra README (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `EC2_SSH_KEY`).

## Related repositories
- 🛠️ Backend: taskboard-backend
- 🌍 Infrastructure: taskboard-infra (Terraform)
