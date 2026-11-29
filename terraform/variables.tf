variable "aws_region" {
  description = "The AWS deployment region"
  type        = string
  default     = "ap-south-1" # Asia Pacific (Mumbai)
}

variable "environment" {
  description = "Deployment environment (production, staging, dev)"
  type        = string
  default     = "production"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "public_subnet_cidrs" {
  description = "CIDR blocks for public subnets"
  type        = list(string)
  default     = ["10.0.1.0/24", "10.0.2.0/24"]
}

variable "private_subnet_cidrs" {
  description = "CIDR blocks for private subnets"
  type        = list(string)
  default     = ["10.0.10.0/24", "10.0.20.0/24"]
}

variable "availability_zones" {
  description = "List of availability zones"
  type        = list(string)
  default     = ["ap-south-1a", "ap-south-1b"]
}

variable "instance_type" {
  description = "EC2 instance size for DevBrain app nodes"
  type        = string
  default     = "t3.medium"
}

variable "app_port" {
  description = "Application HTTP listen port"
  type        = number
  default     = 5000
}

variable "nodeport" {
  description = "Kubernetes NodePort for external access"
  type        = number
  default     = 30080
}

variable "key_name" {
  description = "EC2 Key Pair name for SSH access"
  type        = string
  default     = "devbrain-ssh-key"
}

variable "docker_image" {
  description = "Production container image for DevBrain"
  type        = string
  default     = "sumitkumar8544/devbrain:latest"
}
