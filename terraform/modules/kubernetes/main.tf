resource "kubernetes_namespace" "devbrain" {
  metadata {
    name = "devbrain"
    labels = {
      environment = var.environment
      managed_by  = "terraform"
    }
  }
}

resource "kubernetes_config_map" "devbrain_config" {
  metadata {
    name      = "devbrain-config"
    namespace = kubernetes_namespace.devbrain.metadata[0].name
  }

  data = {
    PORT       = "5000"
    NODE_ENV   = "production"
    CLIENT_URL = "*"
  }
}

resource "kubernetes_deployment" "devbrain_app" {
  metadata {
    name      = "devbrain-deployment"
    namespace = kubernetes_namespace.devbrain.metadata[0].name
    labels = {
      app = "devbrain"
    }
  }

  spec {
    replicas = var.replicas

    strategy {
      type = "RollingUpdate"
      rolling_update {
        max_surge       = "1"
        max_unavailable = "0"
      }
    }

    selector {
      match_labels = {
        app = "devbrain"
      }
    }

    template {
      metadata {
        labels = {
          app = "devbrain"
        }
      }

      spec {
        container {
          image             = var.docker_image
          name              = "devbrain"
          image_pull_policy = "IfNotPresent"

          port {
            container_port = 5000
            name           = "http"
          }

          env_from {
            config_map_ref {
              name = kubernetes_config_map.devbrain_config.metadata[0].name
            }
          }

          resources {
            limits = {
              cpu    = "500m"
              memory = "512Mi"
            }
            requests = {
              cpu    = "100m"
              memory = "128Mi"
            }
          }

          liveness_probe {
            http_get {
              path = "/api/health"
              port = 5000
            }
            initial_delay_seconds = 20
            period_seconds        = 15
          }

          readiness_probe {
            http_get {
              path = "/api/health"
              port = 5000
            }
            initial_delay_seconds = 10
            period_seconds        = 10
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "devbrain_service" {
  metadata {
    name      = "devbrain-service"
    namespace = kubernetes_namespace.devbrain.metadata[0].name
  }

  spec {
    selector = {
      app = "devbrain"
    }

    port {
      port        = 5000
      target_port = 5000
      node_port   = 30080
    }

    type = "NodePort"
  }
}
