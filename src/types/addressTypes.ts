export interface CreateAddressInput {
  type: "House" | "Apartment" | "Other";
  fullAddress: string;
}

export interface AddressRecord extends CreateAddressInput {
  addressId: string;
}
