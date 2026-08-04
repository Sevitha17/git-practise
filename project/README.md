# CRUD Starter — React + FastAPI + MySQL

A generic starter app with full CRUD on a single `items` resource
(`id`, `name`, `description`, timestamps). Everything runs via Docker Compose,
so it's ready to deploy on a single EC2 instance.

## Stack

- **Frontend:** React (Vite), served by nginx, proxies `/api/*` to the backend
- **Backend:** FastAPI + SQLAlchemy, connects to MySQL via PyMySQL
- **Database:** MySQL 8.4, running in its own container with a persistent volume

## Project layout

```
project/
├── backend/          FastAPI app
├── frontend/          React app (built and served by nginx)
├── deploy/
│   └── ec2-user-data.sh   Bootstrap script for a fresh EC2 instance
├── docker-compose.yml
└── .env.example
```

## Run locally

1. Copy the env template and set real passwords:
   ```bash
   cp .env.example .env
   ```
2. Build and start everything:
   ```bash
   docker compose up -d --build
   ```
3. Open the app: http://localhost
   API docs (Swagger UI): http://localhost/api/docs is not proxied by default —
   for local API testing, hit the backend directly once you expose its port,
   or run `docker compose exec backend curl localhost:8000/api/health`.

To stop: `docker compose down` (add `-v` to also wipe the database volume).

## Deploy to AWS EC2

### 1. Launch the instance

- AMI: **Amazon Linux 2023**
- Instance type: `t3.small` or larger (t2/t3.micro will be tight with 3 containers)
- Security group inbound rules:
  - **22** (SSH) from your IP
  - **80** (HTTP) from `0.0.0.0/0`
- Paste the contents of `deploy/ec2-user-data.sh` into the **User data** field
  at launch. It installs Docker and the Compose plugin automatically.

### 2. Ship the code to the instance

From your machine:
```bash
scp -r -i your-key.pem ./project ec2-user@<EC2_PUBLIC_IP>:~/project
```
(or `git clone` your repo directly on the instance if it's in version control)

### 3. Configure and start

SSH in, then:
```bash
ssh -i your-key.pem ec2-user@<EC2_PUBLIC_IP>
cd project
cp .env.example .env
nano .env               # set real passwords
docker compose up -d --build
```

### 4. Verify

```bash
curl http://localhost/api/health
```
Then visit `http://<EC2_PUBLIC_IP>` in a browser.

## Notes / next steps for production

- This uses MySQL **in a container** with a Docker volume for persistence —
  fine for a simple/single-instance setup, but the volume lives and dies with
  that EC2 instance. For real durability, back up the volume regularly or move
  to RDS later — the backend only needs `DB_HOST` etc. changed to point at it.
- Put an Elastic IP on the instance so the public address doesn't change on
  reboot.
- For HTTPS, put the instance behind an Application Load Balancer with an ACM
  certificate, or add certbot/Let's Encrypt to the nginx container.
- Tighten `allow_origins=["*"]` in `backend/app/main.py` once you have a real
  domain.
