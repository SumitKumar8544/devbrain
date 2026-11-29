output "security_group_id" {
  description = "ID of the DevBrain security group"
  value       = aws_security_group.app_sg.id
}
