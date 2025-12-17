import { dynamo } from "../utils/dynamo";
import { PutCommand, GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";

interface UserRecord {
  email: string;
  passwordHash: string;
}

export async function insertUser(user: UserRecord): Promise<void> {
  console.log("Post User Repo", user);

  await dynamo.send(
    new PutCommand({
      TableName: "User",
      Item: {
        email: user.email,
        passwordHash: user.passwordHash,
      },
    })
  );
}

export async function findUser(input: any) {
  const result = await dynamo.send(
    new GetCommand({
      TableName: "User",
      Key: {
        email: input.email,
      },
    })
  );

  return result.Item || null;
}

export const findEmail = async (email: string) => {
  const result = await dynamo.send(
    new GetCommand({
      TableName: "User",
      Key: { email },
    })
  );

  // Return same shape as MySQL: [] or [{ email: string }]
  return result.Item ? [{ email: result.Item.email }] : [];
};

export const removeUser = async (email: string) => {
  if (!email) {
    throw new Error("Email is required to delete a user.");
  }

  const result = await dynamo.send(
    new DeleteCommand({
      TableName: "User",
      Key: { email },
    })
  );

  return result;
};
