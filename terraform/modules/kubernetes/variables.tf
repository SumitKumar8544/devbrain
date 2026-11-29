variable "environment" {
  type        = string
  description = "Environment name"
  default     = "production"
}

variable "replicas" {
  type        = number
  description = "Number of pod replicas"
  default     = 2
}

variable "docker_image" {
  type        = string
  description = "Docker image for deployment"
  default     = "sumitkumar8544/devbrain:latest"
}
