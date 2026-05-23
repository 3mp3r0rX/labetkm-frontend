"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { addressesApi } from "@/lib/addresses";
import { useAuth } from "./AuthContext";
import type { Address, CreateAddressRequest, UpdateAddressRequest } from "@/types/api";
import { ApiError } from "@/lib/api";

interface AddressContextType {
  addresses: Address[];
  defaultAddress: Address | null;
  loading: boolean;
  fetchAddresses: () => Promise<void>;
  createAddress: (data: CreateAddressRequest, isDefault?: boolean) => Promise<void>;
  updateAddress: (addressId: string, data: UpdateAddressRequest) => Promise<void>;
  deleteAddress: (addressId: string) => Promise<void>;
  setDefaultAddress: (addressId: string) => Promise<void>;
}

const AddressContext = createContext<AddressContextType | undefined>(undefined);

export function AddressProvider({ children }: { children: React.ReactNode }) {
  const { token, isAuthenticated } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [defaultAddress, setDefaultAddressState] = useState<Address | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAddresses = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await addressesApi.getAddresses(token);
      setAddresses(response.addresses);

      const defaultAddr = response.addresses.find((addr) => addr.is_default);
      if (defaultAddr) {
        setDefaultAddressState(defaultAddr);
      } else {
        try {
          const defaultResp = await addressesApi.getDefaultAddress(token);
          if (defaultResp?.address) {
            setDefaultAddressState(defaultResp.address);
          }
        } catch (err) {
          if (err instanceof ApiError && err.status === 404) {
          } else {
            throw err;
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (isAuthenticated && token) {
      fetchAddresses();
    } else {
      setAddresses([]);
      setDefaultAddressState(null);
      setLoading(false);
    }
  }, [isAuthenticated, token, fetchAddresses]);

  const createAddress = useCallback(async (data: CreateAddressRequest, isDefault: boolean = false) => {
    if (!token) {
      throw new Error("Not authenticated");
    }

    await addressesApi.createAddress(data, token, isDefault);
    await fetchAddresses();
  }, [token, fetchAddresses]);

  const updateAddress = useCallback(async (addressId: string, data: UpdateAddressRequest) => {
    if (!token) {
      throw new Error("Not authenticated");
    }

    await addressesApi.updateAddress(addressId, data, token);
    await fetchAddresses();
  }, [token, fetchAddresses]);

  const deleteAddress = useCallback(async (addressId: string) => {
    if (!token) {
      throw new Error("Not authenticated");
    }

    await addressesApi.deleteAddress(addressId, token);
    await fetchAddresses();
  }, [token, fetchAddresses]);

  const setDefault = useCallback(async (addressId: string) => {
    if (!token) {
      throw new Error("Not authenticated");
    }

    await addressesApi.setDefaultAddress(addressId, token);
    await fetchAddresses();
  }, [token, fetchAddresses]);

  return (
    <AddressContext.Provider
      value={{
        addresses,
        defaultAddress,
        loading,
        fetchAddresses,
        createAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress: setDefault,
      }}
    >
      {children}
    </AddressContext.Provider>
  );
}

export function useAddresses() {
  const context = useContext(AddressContext);
  if (context === undefined) {
    throw new Error("useAddresses must be used within an AddressProvider");
  }
  return context;
}
