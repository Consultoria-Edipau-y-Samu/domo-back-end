# Look up your hosted zone
data "aws_route53_zone" "domoapp_mx" {
  name         = "domoapp.mx."
  private_zone = false
}

# Request cert
resource "aws_acm_certificate" "api_cert" {
  domain_name       = "api.domoapp.mx"
  validation_method = "DNS"
  lifecycle {
    create_before_destroy = true
  }
}

# DNS validation records
resource "aws_route53_record" "api_cert_validation" {
  for_each = {
    for dvo in aws_acm_certificate.api_cert.domain_validation_options :
    dvo.domain_name => {
      name  = dvo.resource_record_name
      type  = dvo.resource_record_type
      value = dvo.resource_record_value
    }
  }
  zone_id = data.aws_route53_zone.domoapp_mx.zone_id
  name    = each.value.name
  type    = each.value.type
  ttl     = 60
  records = [each.value.value]
}

# Complete validation
resource "aws_acm_certificate_validation" "api_cert_validated" {
  certificate_arn         = aws_acm_certificate.api_cert.arn
  validation_record_fqdns = [for r in aws_route53_record.api_cert_validation : r.fqdn]
}
