#!/bin/bash
# EC2 user-data script for Amazon Linux 2023
# Paste this into the "User data" field when launching the instance.
# It installs Docker + the Docker Compose plugin and starts them on boot.
# After the instance is running, upload the project (git clone or scp)
# and run `docker compose up -d --build` from the project root.

set -e

dnf update -y
dnf install -y docker git

systemctl enable docker
systemctl start docker

# Install the Docker Compose plugin
mkdir -p /usr/local/lib/docker/cli-plugins
curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-x86_64 \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

# Let ec2-user run docker without sudo
usermod -aG docker ec2-user

echo "Docker and Docker Compose installed. Deploy your project, then run:"
echo "  cd /path/to/project && docker compose up -d --build"
