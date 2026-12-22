# MyBooks – DevSecOps Pipeline

MyBooks is a Node.js web application for managing books. It uses a MySQL database and is deployed to an Azure Virtual Private Server (VPS) through an automated DevSecOps pipeline.

The project demonstrates containerization, Continuous Integration (CI), Continuous Deployment (CD), automated security scanning, HTTPS, and infrastructure monitoring.

## 1. Technology Stack

- **Backend:** Node.js 24, TypeScript, Express 5
- **Database:** MySQL 8.4
- **Database driver:** mysql2
- **Containerization:** Docker and Docker Compose
- **Reverse proxy:** Caddy
- **CI/CD:** GitHub Actions
- **Container registry:** GitHub Container Registry (GHCR)
- **Security scanning:** Gitleaks, npm audit, Trivy
- **Hosting:** Microsoft Azure VPS
- **Monitoring:** Grafana Cloud, Grafana Alloy and cAdvisor

## 2. Application Features

- Display books stored in the MySQL database.
- Add new books through the web application.
- Health endpoint that checks application and database connectivity.
- Display the application version, deployment time and uptime.
- Update uptime information automatically without refreshing the page.
- Persistent database storage using Docker volumes.

### Health Endpoint

`/health`

The endpoint reports the application status and database connection status, allowing external systems to verify that both the application and its database connection are healthy.

### Application Information

The `/info` endpoint provides application information, including its version, deployment time and uptime.

The application displays this information on the web page, with uptime updating automatically without requiring a page refresh.

## 3. Docker Architecture

The production environment consists of three main services:

- **App:** Runs the Node.js application using a production-oriented, multi-stage Docker image and a non-root user.
- **Database:** Runs a custom MySQL image that automatically initializes the database schema and test data when starting with an empty database.
- **Caddy:** Acts as the reverse proxy and handles HTTPS certificates, automatic certificate renewal and HTTP-to-HTTPS redirection.

Docker Compose manages all three services.

### Application and Database Readiness

Docker Compose uses health checks and service dependencies to ensure that:

- MySQL is considered ready only after it passes its database health check.
- The application starts only after the database becomes healthy and can accept queries.
- Caddy waits for the application to become healthy before starting its dependent service.

This ensures that application startup depends on actual database readiness rather than merely the database container being started.

### Persistent Storage

MySQL data is stored in a persistent named Docker volume.

Database records remain available after container restarts and container recreation, as long as the persistent volume is retained.

### Automatic Recovery

The production services use Docker restart policies so that they can recover automatically after a VPS reboot.

## 4. CI – Continuous Integration

The CI workflow is defined in `.github/workflows/ci.yml`.

It runs on pushes to `main` and feature branches, and on pull requests targeting `main`.

The workflow performs the following checks:

1. Checks out the repository and its Git history.
2. Scans for exposed secrets using Gitleaks.
3. Installs dependencies using `npm ci`.
4. Runs `npm audit` with a high-severity threshold.
5. Builds the TypeScript application.
6. Builds the application and database Docker images.
7. Scans both images using Trivy for HIGH and CRITICAL vulnerabilities.
8. Starts the application and database using Docker Compose.
9. Runs automated tests.

Security and test failures cause the CI workflow to fail.

### Merge Protection

GitHub branch protection is enabled for the `main` branch.

Changes must go through pull requests, and the required CI status check must succeed before a pull request can be merged.

The security checks are integrated into the CI workflow so that detected security problems can prevent a successful CI result and therefore block merging.

A failed CI run was intentionally demonstrated to verify that failing checks prevent a pull request from being merged.

The CI workflow is responsible for validation only. It does not publish Docker images or deploy the application to the VPS.

## 5. CD – Continuous Deployment

The CD workflow is defined in `.github/workflows/cd.yml`.

It runs automatically when changes are pushed to `main`, and can also be started manually using `workflow_dispatch`, without requiring a new commit.

### Deployment Process

The deployment process:

1. Builds the application Docker image.
2. Builds the database Docker image.
3. Publishes both images to GitHub Container Registry.
4. Tags both images with the Git commit SHA.
5. Connects securely to the Azure VPS using GitHub Actions secrets.
6. Transfers the production Compose configuration and Caddy configuration.
7. Pulls the new images and updates the running services.

### Image Traceability

Both published images are tagged with the Git commit SHA.

This makes it possible to identify the exact source commit used to build each image.

### Build Cache Optimization

Docker Buildx GitHub Actions cache is used to reuse previously built image layers between pipeline runs.

To demonstrate the effect of build caching, the CD workflow was manually executed twice without changing the source code.

The recorded execution times were:

- First run: 3 minutes 35 seconds.
- Second run: 56 seconds.

The second run completed significantly faster because previously built image layers could be reused.

### Deployment Environment

The VPS only pulls and runs prebuilt images from GHCR.

Application images are built in GitHub Actions, not on the VPS. The server does not compile the application or install its application dependencies during deployment.

## 6. Security

The project includes several security measures:

- Gitleaks scans the Git repository and its history for exposed secrets.
- `npm audit` checks dependencies for known vulnerabilities.
- Trivy scans both Docker images for HIGH and CRITICAL vulnerabilities.
- The application runs as a non-root user.
- Production images use a multi-stage build.
- The production application image contains only the dependencies required at runtime.
- Sensitive configuration is kept outside Git and supplied through environment variables and GitHub Actions secrets.
- The production environment uses a persistent database volume.
- Only the reverse proxy exposes the application to the public internet.
- GitHub branch protection requires changes to go through pull requests and successful required CI checks.

## 7. Monitoring and Observability

Monitoring is provided by Grafana Cloud.

### Monitoring Architecture

Grafana Alloy runs as the monitoring agent in a Docker container on the VPS.

It collects host metrics and scrapes container-level metrics exposed by cAdvisor.

The collected metrics are forwarded to Grafana Cloud using Prometheus remote write.

cAdvisor acts as a container metrics exporter; Grafana Alloy is the monitoring agent responsible for collecting and forwarding the metrics.

### Dashboard

The Grafana dashboard includes:

- Host CPU usage.
- Host RAM usage.
- Free disk space.
- Container status.
- Container memory usage.
- Network download and upload traffic.

The dashboard provides visibility into both the VPS and its running containers.

### Monitoring Reliability and Security

- Grafana Alloy runs as a Docker container with an automatic restart policy.
- cAdvisor also uses an automatic restart policy.
- Monitoring data is sent to Grafana Cloud through outbound connections.
- No monitoring ports are exposed publicly.
- Monitoring credentials are stored outside the Git repository.
- The monitoring setup is designed to recover automatically after a VPS reboot and continue sending metrics.

## 8. Running the Project Locally

### Requirements

- Node.js 24
- npm
- Docker Desktop or Docker Engine with Docker Compose

### Environment Configuration

Configure the required environment variables using `.env.example`.

Create a local `.env` file with the appropriate values before starting the application and database.

Do not commit the actual `.env` file or real credentials.

### Install Dependencies

```bash
npm ci
```

### Build the Application

```bash
npm run build
```

### Run Tests

```bash
npm test
```

### Start the Application

```bash
npm start
```

The application requires a running and accessible MySQL database.

The database and application services can also be started using the development Docker Compose configuration.

## 9. AI Usage

AI tools, including ChatGPT, were used as supporting tools during the development of this project.

They were used to:

- Explain DevSecOps concepts and technologies.
- Support architectural decisions and implementation planning.
- Help troubleshoot development, Docker, deployment and CI/CD issues.
- Review configuration and identify potential improvements.
- Assist with technical documentation.

All implementation decisions, configuration changes and deployment steps were reviewed and carried out by the project developer.

The developer remains responsible for the code, security, testing and final result.

## 10. Deployment

The application is deployed on an Azure VPS and is accessible through HTTPS using Caddy as a reverse proxy.

### Production URL

https://mybooks-cloudsystem.austriaeast.cloudapp.azure.com

### Health Endpoint

https://mybooks-cloudsystem.austriaeast.cloudapp.azure.com/health

The production deployment uses Docker images published to GitHub Container Registry and identified by their Git commit SHA.

Caddy handles HTTPS certificates, automatic certificate renewal and HTTP-to-HTTPS redirection.

The application, database and reverse proxy run in Docker containers on the user's own VPS.
