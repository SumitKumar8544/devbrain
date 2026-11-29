variable "environment" {
  type        = string
  description = "Environment name"
}

variable "subnet_id" {
  type        = string
  description = "Subnet ID where instance will be launched"
}

variable "security_group_id" {
  type        = string
  description = "Security Group ID to attach"
}

variable "instance_type" {
  type        = string
  description = "EC2 Instance type"
  default     = "t3.medium"
}

variable "key_name" {
  type        = string
  description = "Key pair name"
  default     = "devbrain-ssh-key"
}

variable "docker_image" {
  type        = string
  description = "Docker image tag"
  default     = "sumitkumar8544/devbrain:latest"
}
