# IPv4
resource "aws_route53_record" "api_alias_a" {
  zone_id = data.aws_route53_zone.domoapp_mx.zone_id
  name    = "api.domoapp.mx"
  type    = "A"
  alias {
    name                   = aws_api_gateway_domain_name.api_domain.regional_domain_name
    zone_id                = aws_api_gateway_domain_name.api_domain.regional_zone_id
    evaluate_target_health = false
  }
}

# IPv6 (optional but recommended)
resource "aws_route53_record" "api_alias_aaaa" {
  zone_id = data.aws_route53_zone.domoapp_mx.zone_id
  name    = "api.domoapp.mx"
  type    = "AAAA"
  alias {
    name                   = aws_api_gateway_domain_name.api_domain.regional_domain_name
    zone_id                = aws_api_gateway_domain_name.api_domain.regional_zone_id
    evaluate_target_health = false
  }
}
