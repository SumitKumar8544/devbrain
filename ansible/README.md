# 📜 DevBrain Ansible Configuration Management & Automation Suite

This directory contains the production-grade Ansible automation suite for the **DevBrain Full-Stack Cloud-Native Application** as part of **Phase 5: Configuration Management with Ansible** (ENSP461 Capstone Project).

---

## 🏗️ Directory Structure

```
ansible/
├── ansible.cfg                    # Ansible runtime configuration & defaults
├── inventory.ini                  # Infrastructure inventory (webservers, dbservers, local)
├── site.yml                       # Master playbook orchestrating all phases
├── group_vars/
│   └── all.yml                    # Global variables (ports, images, env, packages)
├── templates/
│   ├── env.j2                     # Jinja2 template for production .env file
│   └── docker-compose.yml.j2      # Jinja2 template for multi-container compose stack
└── playbooks/
    ├── 01-system-setup.yml        # System update, security hardening, UFW firewall
    ├── 02-docker-install.yml      # Automated Docker CE, containerd, and Compose plugin
    ├── 03-deploy-app.yml          # Container stack deployment & health check verification
    └── 04-k8s-cluster-deploy.yml  # Declarative Kubernetes orchestration via Ansible
```

---

## 🎯 Playbook Breakdown

| Playbook | Purpose | Idempotent |
| :--- | :--- | :---: |
| `01-system-setup.yml` | Updates apt repos, upgrades packages, configures UFW firewall (ports 22, 80, 443, 5000, 30080), creates deploy user. | Yes |
| `02-docker-install.yml` | Configures Docker official apt repository, installs Docker CE + Compose, enables systemd services. | Yes |
| `03-deploy-app.yml` | Renders templates, pulls Docker image `sumitkumar8544/devbrain:latest`, deploys via compose, verifies `/api/health`. | Yes |
| `04-k8s-cluster-deploy.yml`| Deploys Kubernetes manifests from `k8s/` and verifies pod rollout and service status. | Yes |
| `site.yml` | Master orchestrator running the full sequence in order. | Yes |

---

## 🚀 Execution Guide

### 1. Test Syntax Validity
Verify that all YAML playbooks and Jinja2 templates are structurally and syntactically valid:
```bash
ansible-playbook -i inventory.ini site.yml --syntax-check
```

### 2. Perform a Dry Run (Check Mode)
Simulate playbook execution without making actual modifications on target hosts:
```bash
ansible-playbook -i inventory.ini site.yml --check
```

### 3. Run Individual Playbooks
To run a specific stage of the configuration pipeline:
```bash
# Run system setup only
ansible-playbook -i inventory.ini playbooks/01-system-setup.yml

# Run Docker installation only
ansible-playbook -i inventory.ini playbooks/02-docker-install.yml

# Run DevBrain deployment only
ansible-playbook -i inventory.ini playbooks/03-deploy-app.yml

# Run Kubernetes deployment via Ansible
ansible-playbook -i inventory.ini playbooks/04-k8s-cluster-deploy.yml -l local
```

### 4. Run the Full End-to-End Orchestrator
Execute the complete infrastructure provisioning and application deployment pipeline:
```bash
ansible-playbook -i inventory.ini site.yml
```

---

## 🛡️ Key Enterprise Features Demonstrated

1. **Idempotency**: Running playbooks multiple times produces `changed=0`, ensuring safe re-execution.
2. **Templating with Jinja2**: Sensitive environment variables and compose configurations are generated dynamically from `group_vars/all.yml`.
3. **Handlers**: Services are only restarted when configuration files actually change.
4. **Health Checking**: The deployment playbook verifies application health via HTTP GET `/api/health` before reporting success.
5. **Security Hardening**: Automated firewall configuration (UFW) with least-privilege port access.
