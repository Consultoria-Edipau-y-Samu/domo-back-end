#--------------------------------------------------
# LAMBDA FUNCTION: API HANDLER
#--------------------------------------------------

resource "aws_lambda_function" "api_handler" {
  function_name = "domo-ts-api-handler"  # Name of the Lambda function in AWS
  handler       = "index.handler"        # Entry point: index.js → exports.handler
  runtime       = "nodejs18.x"           # Node.js runtime version
  role          = aws_iam_role.lambda_exec.arn  # IAM role with execution permissions

  # Path to the Lambda deployment package (ZIP file)
  filename         = "${path.module}/../lambda.zip"
  source_code_hash = filebase64sha256("${path.module}/../lambda.zip")  # Ensures updates trigger redeploy

  # Timeout after 10 seconds (useful for database/API calls that may take time)
  timeout = 10

}
