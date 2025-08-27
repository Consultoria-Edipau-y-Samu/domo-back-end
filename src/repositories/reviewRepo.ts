import { getConnection } from "../utils/db";
import { ReviewRecord } from "../types/reviewTypes";

export const insertReview = async (review: ReviewRecord) => {
  const conn = await getConnection();

  try {
    await conn.beginTransaction();

    // 1) insert the review
    await conn.execute(
      "INSERT INTO `Review` (`reviewId`,`content`,`score`,`userId`,`addressId`,`price`) VALUES (?,?,?,?,?,?)",
      [review.reviewId, review.content, review.score, review.userId, review.addressId, review.price]
    );

    // 2) idempotent flag update (no read-before-write)
    await conn.execute(
      "UPDATE `User` SET `hasContributed` = 1 WHERE `userId` = ? AND (`hasContributed` IS NULL OR `hasContributed` = 0)",
      [review.userId]
    );

    await conn.commit();
  } catch (err) {
    try {
      await conn.rollback();
    } catch {}
    throw err;
  } finally {
    await conn.end();
  }
};

export const findReview = async (addressId: string) => {
  const conn = await getConnection();

  try {
    const [rows] = await conn.execute(`SELECT * FROM Review WHERE addressId = ?`, [
      addressId ?? null,
    ]);
    return rows;
  } finally {
    await conn.end();
  }
};
