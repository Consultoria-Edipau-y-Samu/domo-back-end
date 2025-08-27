export interface CreateReviewInput {
  content: string;
  score: string;
  userId: string;
  fullAddress: string;
  price: string;
}

export interface ReviewRecord {
  reviewId: string;
  content: string;
  score: string;
  userId: string;
  addressId: string;
  price: string;
}
