import { dynamo } from "../utils/dynamo";
import { PutCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { ReviewRecord } from "../types/reviewTypes";

/**
 * Insert a review and update User.hasContributed (idempotent)
 */
export const insertReview = async (review: ReviewRecord): Promise<boolean> => {
  const createdAt = new Date().toISOString();

  // 1) Insert review
  await dynamo.send(
    new PutCommand({
      TableName: "Review",
      Item: {
        // 🔑 Primary Key
        addressKey: review.addressKey, // normalized full address (PK)
        createdAt, // SK

        // Attributes
        email: review.email,
        content: review.content,
        score: review.score,
        price: review.price,
      },
    })
  );

  // 2) Idempotent flag update on User
  await dynamo.send(
    new UpdateCommand({
      TableName: "User",
      Key: {
        email: review.email,
      },
      UpdateExpression: "SET hasContributed = :true",
      ConditionExpression: "attribute_not_exists(hasContributed) OR hasContributed = :false",
      ExpressionAttributeValues: {
        ":true": true,
        ":false": false,
      },
    })
  );

  return true;
};

/**
 * Find all reviews for a given address
 */
export const findReviewsByAddress = async (addressKey: string) => {
  const result = await dynamo.send(
    new QueryCommand({
      TableName: "Review",
      KeyConditionExpression: "addressKey = :addressKey",
      ExpressionAttributeValues: {
        ":addressKey": addressKey,
      },
      ScanIndexForward: false, // newest first
    })
  );

  return result.Items || [];
};

/**
 * Find all reviews written by a user
 */
export const findReviewsByUser = async (email: string) => {
  const result = await dynamo.send(
    new QueryCommand({
      TableName: "Review",
      IndexName: "email-createdAt-index",
      KeyConditionExpression: "email = :email",
      ExpressionAttributeValues: {
        ":email": email,
      },
      ScanIndexForward: false, // newest first
    })
  );

  return result.Items || [];
};
