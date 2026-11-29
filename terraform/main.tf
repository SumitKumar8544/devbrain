# DevBrain Infrastructure Root Module Orchestration

# 1. Virtual Private Cloud (VPC) & Subnets
module "vpc" {
  source = "./modules/vpc"

  vpc_cidr             = var.vpc_cidr
  public_subnet_cidrs  = var.public_subnet_cidrs
  private_subnet_cidrs = var.private_subnet_cidrs
  availability_zones   = var.availability_zones
  environment          = var.environment
}

# 2. Security Groups & Firewall Rules
module "security" {
  source = "./modules/security"

  vpc_id      = module.vpc.vpc_id
  environment = var.environment
  app_port    = var.app_port
  nodeport    = var.nodeport
}

# 3. Compute Instance (EC2 Application Node)
module "compute" {
  source = "./modules/compute"

  environment       = var.environment
  subnet_id         = module.vpc.public_subnet_ids[0]
  security_group_id = module.security.security_group_id
  instance_type     = var.instance_type
  key_name          = var.key_name
  docker_image      = var.docker_image
}
