output "instance_id" {
  description = "EC2 Instance ID"
  value       = aws_instance.devbrain_node.id
}

output "public_ip" {
  description = "Public IP address of the DevBrain compute node"
  value       = aws_instance.devbrain_node.public_ip
}

output "public_dns" {
  description = "Public DNS of the DevBrain compute node"
  value       = aws_instance.devbrain_node.public_dns
}
