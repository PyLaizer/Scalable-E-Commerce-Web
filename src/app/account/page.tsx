import type { Metadata } from "next";
import { ProfilePanel } from "@/features/account/profile-panel";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your KŌRA account profile.",
};

export default function AccountProfilePage() {
  return <ProfilePanel />;
}
