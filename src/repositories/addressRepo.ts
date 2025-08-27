import { getConnection } from "../utils/db";
import { AddressRecord } from "../types/addressTypes";

export const insertAddress = async (address: AddressRecord) => {
  const conn = await getConnection();
  try {
    await conn.execute(`INSERT INTO Address (addressId, type, fullAddress) VALUES (?,?,?)`, [
      address.addressId,
      address.type,
      address.fullAddress,
    ]);
  } finally {
    await conn.end();
  }
};

export const findAddress = async (fullAddress: string) => {
  const conn = await getConnection();
  try {
    const [rows] = await conn.execute(`SELECT * FROM Address WHERE fullAddress = ?`, [
      fullAddress ?? null,
    ]);
    return rows;
  } finally {
    await conn.end();
  }
};
