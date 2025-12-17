# Too expensive
# # ===================================================================
# # ✅ SECURITY GROUP SOLO PARA MySQL (abierto a TU IP)
# # ===================================================================

# resource "aws_security_group" "mysql_sg" {
#   name        = "mysql-sg"
#   description = "Allow MySQL from your IP only"

#   # 🚫 No vpc_id → no se necesita si no hay VPC. Pero AWS requiere uno,
#   # entonces si no quieres nada, deja RDS sin SG y usa 'publicly_accessible'.

#   ingress {
#     description = "Allow MySQL from your IP"
#     from_port   = 3306
#     to_port     = 3306
#     protocol    = "tcp"
#     cidr_blocks = ["0.0.0.0/0"] # 👈 PON TU IP AQUÍ
#   }

#   egress {
#     from_port   = 0
#     to_port     = 0
#     protocol    = "-1"
#     cidr_blocks = ["0.0.0.0/0"]
#   }

#   tags = {
#     Name = "MySQL SG"
#   }
# }

# # ===================================================================
# # ✅ INSTANCIA RDS MySQL (db.t4g.micro)
# # ===================================================================

# resource "aws_db_instance" "mysql_rds" {
#   identifier              = "mysql-rds-micro"
#   engine                  = "mysql"
#   engine_version          = "8.0"
#   instance_class          = "db.t4g.micro"
#   allocated_storage       = 20
#   storage_type            = "gp2"
#   username                = var.db_username
#   password                = var.db_password

#   # 🚫 SIN db_subnet_group_name
#   publicly_accessible     = true # 👈 clave!
#   vpc_security_group_ids  = [aws_security_group.mysql_sg.id]

#   skip_final_snapshot     = true
#   backup_retention_period = 1
#   deletion_protection     = false

#   tags = {
#     Name = "MySQL Cheapest RDS Public"
#   }
# }

# # ===================================================================
# # ✅ OUTPUT — Endpoint del MySQL público
# # ===================================================================

# output "mysql_rds_endpoint" {
#   value       = aws_db_instance.mysql_rds.endpoint
#   description = "MySQL RDS public endpoint"
# }


