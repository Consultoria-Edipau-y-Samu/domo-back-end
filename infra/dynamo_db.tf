resource "aws_dynamodb_table" "user_table" {
  name         = "User"
  billing_mode = "PAY_PER_REQUEST"

  hash_key = "email"

  attribute {
    name = "email"
    type = "S"
  }

  tags = {
    Environment = "dev"
  }
}

resource "aws_dynamodb_table" "review_table" {
  name         = "Review"
  billing_mode = "PAY_PER_REQUEST"

  # 🔑 Primary key
  hash_key  = "addressKey"
  range_key = "createdAt"

  attribute {
    name = "addressKey"
    type = "S"
  }

  attribute {
    name = "createdAt"
    type = "S"
  }

  # GSI attribute
  attribute {
    name = "email"
    type = "S"
  }

  global_secondary_index {
    name            = "email-createdAt-index"
    hash_key        = "email"
    range_key       = "createdAt"
    projection_type = "ALL"
  }

  tags = {
    Environment = "dev"
  }
}







