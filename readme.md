# Skaffold + Kubernetes Microservices Demo

This project demonstrates a complete microservices workflow from scratch using Node.js, Docker, Kubernetes, and Skaffold.

## Goals

- Build two backend services.
- Containerize both services with Docker.
- Deploy them on Kubernetes with Deployments and Services.
- Route traffic using Ingress.
- Speed up development with Skaffold.
- Understand how to move from manual Kubernetes commands to Skaffold automation.

## Project Structure

```text
backend/
	core/
		dockerfile
		nodemon.json
		package.json
		server.js
	service2/
		dockerfile
		nodemon.json
		package.json
		server.js

k8s/
	coreDeployment.yml
	service2deployment.yml
	coreservice.yml
	service2Service.yml
	ingress.yml

skaffold.yml
readme.md
```

## Architecture

- `core` service
	- App port: `3000`
	- Route: `GET /`
- `service2` service
	- App port: `3001`
	- Route: `GET /api/service2`
- Kubernetes Services expose both internally at port `80`.
- Ingress routes:
	- `/` -> `core-service`
	- `/api/service2` -> `service2-service`
- Skaffold port-forward:
	- `core-service:80` -> `localhost:3000`
	- `service2-service:80` -> `localhost:4000`

## Prerequisites

Install:

- Docker Desktop (Kubernetes enabled) or Minikube
- `kubectl`
- `skaffold`
- Node.js (optional, for running services outside containers)

Verify tools:

```bash
docker --version
kubectl version --client
skaffold version
kubectl get nodes
```

## Service Setup

Each service uses:

- `express`
- `morgan`
- `nodemon` in development via npm script

Both `package.json` files include:

```json
"scripts": {
	"dev": "npx nodemon server.js"
}
```

## Nodemon Configuration

Both services use this pattern:

```json
{
	"watch": ["server.js"],
	"ext": "js,json",
	"ignore": ["node_modules"],
	"exec": "node server.js"
}
```

## Docker Setup

Both Dockerfiles follow the same flow:

1. Use `node:20-alpine`
2. Set `WORKDIR /app`
3. Copy package files and install dependencies
4. Copy source code
5. Expose app port
6. Run `npm run dev`

## Kubernetes Manifests

### Deployments

- `coreDeployment.yml`
	- Deployment: `core-deployment`
	- Replicas: `2`
	- Image: `core:latest`
- `service2deployment.yml`
	- Deployment: `service2-deployment`
	- Replicas: `2`
	- Image: `service2:latest`

### Services

- `coreservice.yml`
	- Service: `core-service`
	- `port: 80` -> `targetPort: 3000`
- `service2Service.yml`
	- Service: `service2-service`
	- `port: 80` -> `targetPort: 3001`

### Ingress

- `ingress.yml`
	- Ingress name: `queue-ingress`
	- Class: `nginx`
	- Path routing:
		- `/` -> `core-service`
		- `/api/service2` -> `service2-service`

## Manual Kubernetes Workflow (Without Skaffold)

This is the full manual method.

### 1) Build images manually

```bash
docker build -t core:latest backend/core
docker build -t service2:latest backend/service2
```

### 2) Apply manifests

```bash
kubectl apply -f k8s/coreDeployment.yml
kubectl apply -f k8s/service2deployment.yml
kubectl apply -f k8s/coreservice.yml
kubectl apply -f k8s/service2Service.yml
kubectl apply -f k8s/ingress.yml
```

Or all at once:

```bash
kubectl apply -f k8s/
```

### 3) Verify resources

```bash
kubectl get deployments
kubectl get pods
kubectl get svc
kubectl get ingress
```

### 4) Access services locally with manual port-forward

Use two terminals:

```bash
kubectl port-forward svc/core-service 3000:80
```

```bash
kubectl port-forward svc/service2-service 4000:80
```

### 5) Test endpoints

```bash
curl http://localhost:3000/
curl http://localhost:4000/api/service2
```

### 6) Check logs

```bash
kubectl logs deployment/core-deployment
kubectl logs deployment/service2-deployment
```

### 7) Cleanup

```bash
kubectl delete -f k8s/
```

## Skaffold Integration

Your `skaffold.yml` automates build, deploy, sync, and port-forward.

Current behavior:

- Builds local images for `core` and `service2`
- Uses `push: false` for local cluster workflows
- Applies Kubernetes YAML from `k8s/`
- Syncs changed `.js` and `.json` files to `/app`
- Port-forwards both services automatically

## Skaffold Development Workflow

Run from project root:

```bash
skaffold dev
```

What happens automatically:

- Build images
- Deploy manifests
- Watch files for changes
- Sync code changes quickly into running containers
- Restart/reload containers as needed
- Port-forward services to localhost

Test:

```bash
curl http://localhost:3000/
curl http://localhost:4000/api/service2
```

Stop dev loop:

```bash
# press Ctrl+C in the skaffold terminal
```

## Manual Kubernetes -> Skaffold Command Mapping

- Manual image build:
	- `docker build -t core:latest backend/core`
	- `docker build -t service2:latest backend/service2`
- Skaffold equivalent:
	- `skaffold dev` or `skaffold run`

- Manual deploy:
	- `kubectl apply -f k8s/`
- Skaffold equivalent:
	- `skaffold run`

- Manual port-forward:
	- `kubectl port-forward svc/core-service 3000:80`
	- `kubectl port-forward svc/service2-service 4000:80`
- Skaffold equivalent:
	- Defined once in `skaffold.yml` under `portForward`

- Manual update loop:
	- Rebuild + reapply every time
- Skaffold equivalent:
	- `skaffold dev` watches and syncs continuously

- Manual cleanup:
	- `kubectl delete -f k8s/`
- Skaffold equivalent:
	- `skaffold delete`

## Production Usage with Skaffold

For production, do not rely on local images. Push images to a registry and use immutable tags.

### 1) Add a production profile in `skaffold.yml`

Example profile:

```yaml
profiles:
	- name: prod
		build:
			local:
				push: true
			artifacts:
				- image: your-registry/core
					context: backend/core
				- image: your-registry/service2
					context: backend/service2
```

### 2) Build and deploy production profile

```bash
skaffold run -p prod
```

### 3) Production best practices

- Use registry images with versioned tags
- Configure proper replica counts
- Add readiness and liveness probes
- Use environment variables from ConfigMaps/Secrets
- Enable TLS on Ingress
- Use CI/CD to run `skaffold run -p prod`

## Useful Commands

```bash
kubectl get all
kubectl get ingress
kubectl describe ingress queue-ingress
kubectl logs deployment/core-deployment
kubectl logs deployment/service2-deployment
skaffold dev
skaffold run
skaffold delete
```

## Troubleshooting

### `skaffold: command not found`

Install Skaffold and verify:

```bash
skaffold version
```

### Typo in command

Use `skaffold dev` (correct), not `skffold dev`.

### Pod/container exits unexpectedly

- Check logs:

```bash
kubectl logs deployment/core-deployment
kubectl logs deployment/service2-deployment
```

- Check image and entry command in Dockerfiles.

### Port mismatch warning

Ensure `service2deployment.yml` container port matches app port `3001`.

## Revision Checklist (Concepts)

- What is a container image and why build it?
- Why use Deployment instead of creating Pods manually?
- Difference between Service `port` and `targetPort`.
- How Ingress path routing works.
- Why Skaffold improves developer productivity.
- Difference between `skaffold dev` and `skaffold run`.
- Why production needs pushed images and stable tags.

## Quick Start

```bash
skaffold dev
```

Then test:

```bash
curl http://localhost:3000/
curl http://localhost:4000/api/service2
```
