// import { v4 as uuidv4 } from "uuid";
// import { insertAddress, findAddress } from "../repositories/addressRepo";
// import { CreateAddressInput } from "../types/addressTypes";

// export const createAddress = async (data: CreateAddressInput) => {
//   if (!data.type || !data.fullAddress) {
//     throw new Error("Missing required fields");
//   }

//   //TODO Validation address
//   const addressId = uuidv4();

//   await insertAddress({
//     addressId,
//     ...data,
//   });

//   return { success: true, message: "Address created successfully." };
// };

// export const getAddress = async (fullAddress: string) => {
//   if (!fullAddress) {
//     throw new Error("Full address is required");
//   }

//   const address = await findAddress(fullAddress);

//   if (!address || (address as any[]).length === 0) {
//     return { success: false, message: "Address not found" };
//   }

//   return { success: true, address };
// };
