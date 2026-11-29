output "namespace" {
  description = "Kubernetes namespace created"
  value       = kubernetes_namespace.devbrain.metadata[0].name
}

output "deployment_name" {
  description = "Kubernetes deployment name"
  value       = kubernetes_deployment.devbrain_app.metadata[0].name
}

output "service_name" {
  description = "Kubernetes service name"
  value       = kubernetes_service.devbrain_service.metadata[0].name
}
