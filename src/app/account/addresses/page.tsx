import type { Metadata } from "next";
import { AddressesPanel } from "@/features/account/addresses-panel";

export const metadata: Metadata = {
  title: "Shipping Addresses",
  description: "Manage your saved KŌRA shipping addresses.",
};

export default function AccountAddressesPage() {
  return <AddressesPanel />;
}
