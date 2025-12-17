// import { dynamo } from "../utils/dynamo";
// import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

// interface AddressRecord {
//   addressId: string;
//   type: string;
//   fullAddress: string;
// }

// /**
//  * Insert address
//  */
// export const insertAddress = async (address: AddressRecord): Promise<void> => {
//   await dynamo.send(
//     new PutCommand({
//       TableName: "Address",
//       Item: {
//         addressId: address.addressId,
//         type: address.type,
//         fullAddress: address.fullAddress,
//         createdAt: new Date().toISOString(),
//       },
//     })
//   );
// };

// /**
//  * Find address by fullAddress (GSI)
//  */
// export const findAddress = async (fullAddress: string) => {
//   const result = await dynamo.send(
//     new QueryCommand({
//       TableName: "Address",
//       IndexName: "fullAddress-index",
//       KeyConditionExpression: "fullAddress = :fullAddress",
//       ExpressionAttributeValues: {
//         ":fullAddress": fullAddress,
//       },
//     })
//   );

//   return result.Items || [];
// };
