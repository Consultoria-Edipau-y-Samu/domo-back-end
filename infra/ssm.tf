resource "aws_ssm_parameter" "db_password" {
  name        = "/myapp/db/password"
  description = "Database password"
  type        = "SecureString"
  value       = "super-secret-pass"
  key_id      = "alias/aws/ssm"  
}
