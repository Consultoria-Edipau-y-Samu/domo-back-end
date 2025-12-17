export interface CreateReviewInput {
  content: string;
  score: string;
  email: string;
  addressKey: string;
  price: string;
}

export interface ReviewRecord {
  content: string;
  score: string;
  email: string;
  addressKey: string;
  price: string;
}
