# ☸️ DevBrain Kubernetes (K8s) Orchestration Suite

This directory contains the production-grade Kubernetes manifests for orchestrating the **DevBrain Full-Stack Cloud-Native Application** as part of **Phase 4: Container Orchestration with Kubernetes** (ENSP461 Capstone Project).

---

## 📁 Manifests Architecture

| Manifest | Kind | Description |
| :--- | :--- | :--- |
| `configmap.yaml` | `ConfigMap` | Non-sensitive runtime variables (`PORT`, `NODE_ENV`, `CLIENT_URL`). |
| `secret.yaml` | `Secret` | Sensitive credentials (`MONGODB_URI`, `JWT_SECRET`, AI keys, Supabase tokens). |
| `persistentvolume.yaml` | `PersistentVolume` | Local persistent storage volume (1Gi) for SQLite data & uploads. |
| `persistentvolumeclaim.yaml`| `PersistentVolumeClaim` | Storage claim requested by the application pods. |
| `deployment.yaml` | `Deployment` | Manages 2 Pod replicas, `RollingUpdate` strategy, resource limits, and probes. |
| `service.yaml` | `Service` | `NodePort` service exposing port 5000 internally and on port 30080 externally. |
| `hpa.yaml` | `HorizontalPodAutoscaler` | Dynamic pod scaling (2 to 5 replicas) based on 75% target CPU utilization. |
| `kustomization.yaml` | `Kustomization` | Enables one-command multi-resource declarative deployments. |

---

## 🚀 Quickstart: Deploying to Kubernetes

### 1. Apply All Manifests
Deploy the complete application stack using Kustomize:
```bash
kubectl apply -k k8s/
```
*Or using individual files:*
```bash
kubectl apply -f k8s/
```

### 2. Verify Resources & Cluster State
```bash
# Check Pods status
kubectl get pods -l app=devbrain -o wide

# Check Deployments
kubectl get deployments -l app=devbrain

# Check Service & exposed ports
kubectl get services devbrain-service

# Check Persistent Volume Claim binding
kubectl get pvc devbrain-data-pvc
```

### 3. Accessing the Application
- **Via NodePort:** `http://localhost:30080` or `http://<Node-IP>:30080`
- **Via Port-Forwarding (Instant Debugging):**
```bash
kubectl port-forward service/devbrain-service 5000:5000
```
Open `http://localhost:5000` in your browser.

---

## 🔄 Lifecycle Demonstrations (Lab Evaluation)

### 📈 Scaling Pod Replicas
Demonstrate horizontal manual scaling up to 5 pods and down to 2 pods:
```bash
# Scale up to 5 replicas
kubectl scale deployment devbrain-deployment --replicas=5
kubectl get pods -w

# Scale back to 2 replicas
kubectl scale deployment devbrain-deployment --replicas=2
```

### 🚀 Zero-Downtime Rolling Update
Deploy a new version of the container image without downtime:
```bash
kubectl set image deployment/devbrain-deployment devbrain=sumitkumar8544/devbrain:v2 --record

# Track rolling update rollout in real-time
kubectl rollout status deployment/devbrain-deployment
```

### ⏪ Deployment Rollback
Revert an update back to the previous healthy revision:
```bash
# Check rollout history
kubectl rollout history deployment/devbrain-deployment

# Undo rollout to previous revision
kubectl rollout undo deployment/devbrain-deployment

# Verify rollback
kubectl rollout status deployment/devbrain-deployment
```

---

## 🩺 Health Monitoring & Diagnostics

```bash
# View live pod logs
kubectl logs -l app=devbrain --tail=50 -f

# Inspect health check events (Liveness & Readiness probes)
kubectl describe deployment devbrain-deployment

# Execute interactive shell inside pod
kubectl exec -it deployment/devbrain-deployment -- sh
```
