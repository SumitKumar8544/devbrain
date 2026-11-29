# 📊 DevBrain Monitoring & Observability Suite

This directory contains the production-grade monitoring and observability stack for the **DevBrain Full-Stack Cloud-Native Application** as part of **Phase 7: Monitoring & Observability with Prometheus & Grafana** (ENSP461 Capstone Project).

---

## 🏗️ Architecture & Component Overview

```
monitoring/
├── docker-compose.monitoring.yml   # Multi-service telemetry stack (Prometheus, Grafana, Exporters)
├── prometheus/
│   ├── prometheus.yml              # Global scraping targets & evaluation configuration
│   └── alert.rules.yml             # Automated alert thresholds (Outage, Latency, CPU, Memory)
├── grafana/
│   └── provisioning/
│       ├── datasources/
│       │   └── prometheus.yml      # Zero-click automatic Prometheus datasource binding
│       └── dashboards/
│           ├── dashboard-provider.yml
│           └── devbrain-dashboard.json # Pre-built interactive production operations dashboard
└── k8s/
    ├── prometheus.yaml             # In-cluster Kubernetes Prometheus Deployment & NodePort Service
    └── grafana.yaml                # In-cluster Kubernetes Grafana Deployment & NodePort Service
```

---

## 🎯 Telemetry Capabilities

| Component | Port | Description |
| :--- | :--- | :--- |
| **DevBrain API Metrics** | `5000/metrics` | Native Prometheus instrumentation (`prom-client`) exposing HTTP request counters, latency histograms, and Node.js runtime internals. |
| **Prometheus Server** | `9090` | Time-series database scraping targets every 15s, evaluating alerting rules, and answering PromQL queries. |
| **Grafana Dashboards** | `3000` | Automated visual dashboard showing real-time throughput, status code breakdown, p95/p99 latency, and heap memory. |
| **Node Exporter** | `9100` | Hardware and OS telemetry (CPU, RAM, disk I/O, network sockets). |
| **cAdvisor** | `8085` | Deep container telemetry (CPU, memory, filesystem, network per container). |

---

## 🚀 Quickstart: Launching the Monitoring Stack

### 1. Start Telemetry Services via Docker Compose
```bash
cd "C:\Users\Sumit Kumar\Downloads\DevBrain"
docker compose -f monitoring/docker-compose.monitoring.yml up -d
```

### 2. Verify Running Containers
```bash
docker ps --filter "name=devbrain-"
```

### 3. Access Monitoring Web Consoles
- **Grafana Dashboard:** [`http://localhost:3000`](http://localhost:3000)
  - **Username:** `admin`
  - **Password:** `admin`
  - *(The "DevBrain Cloud-Native Operations Dashboard" loads automatically under "DevBrain Operations" folder)*
- **Prometheus UI:** [`http://localhost:9090`](http://localhost:9090)
  - Navigate to **Status $\rightarrow$ Targets** to see `devbrain-app`, `node-exporter`, and `cadvisor` health status.
  - Navigate to **Alerts** to inspect active alert rules.
- **Raw Metrics Endpoint:** [`http://localhost:5000/metrics`](http://localhost:5000/metrics)

---

## 📈 PromQL Queries for Viva & Evaluation

| Metric Category | PromQL Query | Purpose |
| :--- | :--- | :--- |
| **Throughput (QPS)** | `sum(rate(http_requests_total[1m]))` | Real-time queries per second across all endpoints. |
| **Error Rate (%)** | `(sum(rate(http_requests_total{status=~"5.."}[2m])) / sum(rate(http_requests_total[2m]))) * 100` | Percentage of requests failing with HTTP 5xx. |
| **Latency p95** | `histogram_quantile(0.95, sum(rate(http_request_duration_seconds_bucket[5m])) by (le))` | 95th percentile response latency in seconds. |
| **Memory Heap** | `nodejs_heap_size_used_bytes{job="devbrain-app"}` | Real-time Node.js V8 heap memory usage in bytes. |
| **CPU Usage** | `rate(process_cpu_seconds_total{job="devbrain-app"}[1m]) * 100` | Process CPU utilization percentage. |
| **Service Status** | `up{job="devbrain-app"}` | Binary status (`1` for Online, `0` for Down). |

---

## 🚨 Configured Alerting Rules

1. **`DevBrainServiceDown`**: Triggers if DevBrain instance is unreachable (`up == 0`) for more than 30 seconds.
2. **`HighHttp5xxErrorRate`**: Triggers if HTTP 5xx server errors exceed 5% of total traffic over a 2-minute window.
3. **`HighContainerCpuUsage`**: Warns when process CPU utilization exceeds 80% for 2 minutes.
4. **`HighContainerMemoryUsage`**: Warns when Node.js heap consumption crosses 400 MB.
