# 🌍 DevBrain Terraform Infrastructure as Code (IaC) Suite

This directory contains the enterprise-grade modular Terraform Infrastructure as Code (IaC) configuration for the **DevBrain Cloud-Native Application** as part of **Phase 6: Infrastructure as Code with Terraform** (ENSP461 Capstone Project).

---

## 🏗️ Architecture & Module Structure

```
terraform/
├── providers.tf                  # Provider configurations (AWS, Kubernetes, Docker)
├── variables.tf                  # Root input variable declarations
├── terraform.tfvars.example      # Example variable values
├── main.tf                       # Root module wiring up all submodules
├── outputs.tf                    # Root outputs (VPC ID, IPs, App URLs)
└── modules/
    ├── vpc/                      # Networking Module
    │   ├── main.tf               # VPC, Subnets (Public/Private), IGW, Route Tables
    │   ├── variables.tf
    │   └── outputs.tf
    ├── security/                 # Security Group Module
    │   ├── main.tf               # Ingress/Egress rules (SSH 22, HTTP 80/443, App 5000, NodePort 30080)
    │   ├── variables.tf
    │   └── outputs.tf
    ├── compute/                  # Compute & Bootstrap Module
    │   ├── main.tf               # Ubuntu 22.04 LTS EC2 Instance with encrypted gp3 EBS
    │   ├── user_data.sh          # Cloud-init bootstrap script (Docker & DevBrain container)
    │   ├── variables.tf
    │   └── outputs.tf
    └── kubernetes/               # Kubernetes Resources Module
        ├── main.tf               # Declarative K8s Namespace, ConfigMap, Deployment, Service in HCL
        ├── variables.tf
        └── outputs.tf
```

---

## 🎯 Modular Architecture Highlights

1. **VPC Networking (`modules/vpc`)**:
   - Highly available multi-AZ network architecture (`ap-south-1a`, `ap-south-1b`).
   - Public subnets for internet-facing traffic and private subnets for secure backend workloads.
   - Dedicated Internet Gateway and route tables.

2. **Security Hardening (`modules/security`)**:
   - Least-privilege ingress rules covering SSH (`22`), Web (`80`/`443`), DevBrain App (`5000`), and K8s NodePort (`30080`).
   - Full outbound egress routing for package downloads and external API communication.

3. **Compute & Automated Bootstrapping (`modules/compute`)**:
   - Deploys latest Canonical Ubuntu 22.04 LTS AMI.
   - Attaches `user_data.sh` cloud-init automation that installs Docker CE and runs `sumitkumar8544/devbrain:latest` on first boot.

4. **Declarative Kubernetes Management (`modules/kubernetes`)**:
   - Complete HCL translation of Kubernetes manifests (Deployment, Service, ConfigMap) allowing single-tool full-stack provisioning.

---

## 🚀 Execution Guide

### 1. Initialize Working Directory
Downloads provider plugins and initializes modules:
```bash
cd "C:\Users\Sumit Kumar\Downloads\DevBrain\terraform"
terraform init
```

### 2. Format & Validate Code
Check HCL syntax and ensure adherence to HashiCorp standards:
```bash
terraform fmt -recursive
terraform validate
```

### 3. Generate Execution Plan
Inspect proposed changes before provisioning cloud resources:
```bash
terraform plan
```

### 4. Apply Changes
Provision the cloud infrastructure:
```bash
terraform apply -auto-approve
```

### 5. Inspect Outputs
View the provisioned IP addresses, URLs, and IDs:
```bash
terraform output
```

### 6. Clean Up & Destroy Resources
Safely de-provision all cloud infrastructure to prevent ongoing costs:
```bash
terraform destroy -auto-approve
```
