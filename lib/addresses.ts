import { apiRequest } from "./api";
import type {
  CreateAddressRequest,
  UpdateAddressRequest,
  AddressesResponse,
  AddressResponse,
} from "../types/api";

export const addressesApi = {
  async getAddresses(token: string): Promise<AddressesResponse> {
    return apiRequest<AddressesResponse>("/addresses/", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async getAddress(addressId: string, token: string): Promise<AddressResponse> {
    return apiRequest<AddressResponse>(`/addresses/${addressId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async createAddress(data: CreateAddressRequest, token: string, isDefault: boolean = false): Promise<void> {
    const url = isDefault ? `/addresses/?default=true` : "/addresses/";
    return apiRequest<void>(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  async updateAddress(
    addressId: string,
    data: UpdateAddressRequest,
    token: string
  ): Promise<void> {
    return apiRequest<void>(`/addresses/${addressId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  async deleteAddress(addressId: string, token: string): Promise<void> {
    return apiRequest<void>(`/addresses/${addressId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async setDefaultAddress(addressId: string, token: string): Promise<void> {
    return apiRequest<void>(`/addresses/${addressId}/set-default`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },

  async getDefaultAddress(token: string): Promise<AddressResponse | null> {
    try {
      return apiRequest<AddressResponse>("/addresses/default", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      // If no default address exists, return null
      return null;
    }
  },
};
