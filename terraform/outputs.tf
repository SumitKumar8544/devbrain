output "vpc_id" {
  description = "Provisioned VPC ID"
  value       = module.vpc.vpc_id
}

output "public_subnet_ids" {
  description = "List of Public Subnet IDs"
  value       = module.vpc.public_subnet_ids
}

output "security_group_id" {
  description = "Security Group ID guarding the application"
  value       = module.security.security_group_id
}

output "devbrain_instance_id" {
  description = "DevBrain EC2 Instance ID"
  value       = module.compute.instance_id
}

output "devbrain_public_ip" {
  description = "Public IP address of the DevBrain Application Instance"
  value       = module.compute.public_ip
}

output "application_url" {
  description = "Direct Application URL"
  value       = "http://${module.compute.public_ip}:${var.app_port}"
}

output "nodeport_url" {
  description = "Kubernetes NodePort Access URL"
  value       = "http://${module.compute.public_ip}:${var.nodeport}"
}
