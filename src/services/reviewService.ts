import { CreateReviewInput } from "../types/reviewTypes";
import { insertReview, findReviewsByAddress } from "../repositories/reviewRepo";

export const createReview = async (data: CreateReviewInput) => {
  const { content, score, email, addressKey, price } = data;

  if (!content || !score || !email || !addressKey || !price) {
    throw new Error(
      `Missing required fields: ${content}, ${score}, ${email}, ${addressKey}, ${price}`
    );
  }

  if (Number(score) < 1 || Number(score) > 5) {
    throw new Error("Score is wrong");
  }
  if (content.length < 100 || content.length > 1000) {
    throw new Error("Content length is wrong");
  }

  if (Number(price) < 1) {
    throw new Error("Price cannot be less than 1");
  }

  // When I get here I have to make sure addressKey is perfect

  const result = await insertReview({
    addressKey,
    content,
    score,
    email,
    price,
  });
  if (result === true) {
    return {
      success: true,
      contributedFlipped: result,
      message: "Review created successfully and user updated.",
    };
  } else {
    return { success: true, contributedFlipped: result, message: "Review created successfully." };
  }
};

export const getReviewsByAddress = async (addressKey: string) => {
  if (!addressKey) {
    throw new Error("Address is required");
  }

  let address = await findReviewsByAddress(addressKey);

  //   if (!address.success) {
  //     throw new Error(`Address not found in db ${addressObject.address[0]}`);
  //   }

  const addressList = address;

  return { success: true, reviews: addressList };
};
