# # ===================================================================
# # VPC Y SUBNETS — OK
# # ===================================================================
#
# resource "aws_vpc" "main" {
#   cidr_block           = "10.0.0.0/16"
#   enable_dns_support   = true
#   enable_dns_hostnames = true
#
#   tags = {
#     Name = "main-vpc"
#   }
# }
#
# resource "aws_subnet" "private1" {
#   vpc_id            = aws_vpc.main.id
#   cidr_block        = "10.0.1.0/24"
#   availability_zone = "us-east-1a"
#
#   tags = {
#     Name = "private-subnet-1"
#   }
# }
#
# resource "aws_subnet" "private2" {
#   vpc_id            = aws_vpc.main.id
#   cidr_block        = "10.0.2.0/24"
#   availability_zone = "us-east-1b"
#
#   tags = {
#     Name = "private-subnet-2"
#   }
# }
#
# # ===================================================================
# # VPC ENDPOINT DE SECRETS MANAGER — OK
# # ===================================================================
#
# resource "aws_vpc_endpoint" "secretsmanager" {
#   vpc_id            = aws_vpc.main.id
#   service_name      = "com.amazonaws.us-east-1.secretsmanager"
#   vpc_endpoint_type = "Interface"
#
#   subnet_ids = [
#     aws_subnet.private1.id,
#     aws_subnet.private2.id
#   ]
#
#   security_group_ids = [
#     aws_security_group.lambda_sg.id
#   ]
#
#   private_dns_enabled = true
#
#   tags = {
#     Name = "secretsmanager-endpoint"
#   }
# }
#
# resource "aws_security_group_rule" "allow_lambda_to_secretsmanager" {
#   type                     = "ingress"
#   from_port                = 443
#   to_port                  = 443
#   protocol                 = "tcp"
#   security_group_id        = aws_security_group.lambda_sg.id
#   source_security_group_id = aws_security_group.lambda_sg.id
# }
#
# # ===================================================================
# # SECURITY GROUP DE LAMBDA — OK
# # ===================================================================
#
# resource "aws_security_group" "lambda_sg" {
#   name   = "lambda-sg"
#   vpc_id = aws_vpc.main.id
#
#   egress {
#     from_port   = 0
#     to_port     = 0
#     protocol    = "-1"
#     cidr_blocks = ["0.0.0.0/0"]
#   }
#
#   tags = {
#     Name = "Lambda SG"
#   }
# }
#
# # ✅ ✅ FIN network.tf
# # NO HAY NADA DE MYSQL AQUÍ, SOLO INFRA GENERAL
