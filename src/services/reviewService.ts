import { CreateReviewInput } from "../types/reviewTypes";
import { insertReview, findReview } from "../repositories/reviewRepo";
import { v4 as uuidv4 } from "uuid";
import { getAddress, createAddress } from "../services/addressService";
import { findAddress } from "../repositories/addressRepo";

export const createReview = async (data: CreateReviewInput) => {
  const { content, score, userId, fullAddress, price } = data;

  if (!content || !score || !userId || !fullAddress || !price) {
    throw new Error(`Missing required fields: ${content}, ${score}, ${userId}, ${fullAddress}, ${price}`);
  }

  let address = await getAddress(fullAddress);

  if (!address.success) {
    await createAddress({ type: "Apartment", fullAddress });
    address = await getAddress(fullAddress);

    if (!address.success) {
      throw new Error("Failed to create and retrieve address");
    }
  }
  //TODO Frontend tiene que elegir el tipo
  //TODO Validaciones back para new review y front tambien
  const addr = address.address[0];

  const reviewId = uuidv4();

  await insertReview({
    reviewId,
    addressId: addr.addressId,
    content,
    score,
    userId,
    price,
  });

  

  return { success: true, message: "Review created successfully." };
};

export const getReviewByAddress = async (fullAddress: string) => {
  if (!fullAddress) {
    throw new Error("Address is required");
  }

  let addressObject = await getAddress(fullAddress);
  console.log(addressObject);

  let address = await findReview(addressObject.address[0].addressId);
  console.log(address);

  //   if (!address.success) {
  //     throw new Error(`Address not found in db ${addressObject.address[0]}`);
  //   }

  const addressList = address;

  return { success: true, reviews: addressList };
};
