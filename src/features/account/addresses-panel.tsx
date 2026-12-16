"use client";

import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Address } from "@/types/api";
import { AddressSheet } from "./address-sheet";
import type { AddressInput } from "./schemas";
import {
  useAddresses,
  useCreateAddress,
  useDeleteAddress,
  useUpdateAddress,
} from "./use-account";

const KORA_EASE: [number, number, number, number] = [0.2, 0, 0, 1];

export function AddressesPanel() {
  const { data: addresses = [], isLoading } = useAddresses();
  const createMutation = useCreateAddress();
  const updateMutation = useUpdateAddress();
  const deleteMutation = useDeleteAddress();

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null
  );

  const openCreateSheet = () => {
    setEditingAddress(null);
    setSheetOpen(true);
  };

  const openEditSheet = (address: Address) => {
    setEditingAddress(address);
    setSheetOpen(true);
  };

  const handleSave = (values: AddressInput) => {
    if (editingAddress) {
      updateMutation.mutate(
        { id: editingAddress.id, payload: values },
        { onSuccess: () => setSheetOpen(false) }
      );
    } else {
      createMutation.mutate(values, {
        onSuccess: () => setSheetOpen(false),
      });
    }
  };

  const handleSetDefault = (address: Address) => {
    updateMutation.mutate({
      id: address.id,
      payload: { isDefault: true },
    });
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id, {
      onSuccess: () => setConfirmingDeleteId(null),
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: KORA_EASE }}
      className="flex flex-col gap-8"
    >
      {/* Top Action Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-foreground text-4xl leading-tight">
            Shipping Addresses
          </h2>
          <p className="text-muted-foreground text-sm">
            Manage delivery destinations for express checkout.
          </p>
        </div>

        <Button onClick={openCreateSheet} className="shrink-0">
          <Plus className="h-4 w-4 stroke-[1.5]" />
          <span>Add Address</span>
        </Button>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-52 w-full" />
          <Skeleton className="h-52 w-full" />
        </div>
      ) : addresses.length === 0 ? (
        /* Empty State */
        <div className="border-border bg-card/50 flex flex-col items-center justify-center rounded-[2px] border px-6 py-16 text-center">
          <MapPin className="text-muted-foreground h-6 w-6 stroke-[1.5]" />
          <h3 className="font-display text-foreground mt-4 text-2xl">
            No saved destinations yet.
          </h3>
          <p className="text-muted-foreground mt-1.5 max-w-sm text-sm">
            Add your home or studio address for faster checkout and dispatch.
          </p>
          <Button
            variant="secondary"
            onClick={openCreateSheet}
            className="mt-6"
          >
            <Plus className="h-4 w-4 stroke-[1.5]" />
            <span>Add Your First Address</span>
          </Button>
        </div>
      ) : (
        /* 2-Column Architectural Address Card Grid */
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {addresses.map((address, idx) => {
              const indexLabel = String(idx + 1).padStart(2, "0");
              const tagLabel = (address.label || "ADDRESS").toUpperCase();
              const isConfirming = confirmingDeleteId === address.id;

              return (
                <motion.article
                  key={address.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.22, ease: KORA_EASE }}
                  className="border-border bg-background hover:bg-card/50 flex flex-col justify-between rounded-[2px] border transition-colors duration-150"
                >
                  <div className="flex flex-col gap-4 p-6">
                    <header className="flex items-center justify-between gap-2">
                      <span className="text-muted-foreground font-mono text-[12px] font-medium tracking-[0.08em] uppercase tabular-nums">
                        {indexLabel} / {tagLabel}
                      </span>
                      {address.isDefault ? (
                        <Badge variant="success">DEFAULT</Badge>
                      ) : null}
                    </header>

                    <div className="flex flex-col gap-1">
                      <h3 className="text-foreground text-base font-medium">
                        {address.recipientName}
                      </h3>
                      <p className="text-muted-foreground text-[13px] leading-relaxed">
                        {address.streetLine1}
                        {address.streetLine2 ? `, ${address.streetLine2}` : ""}
                        <br />
                        {address.city}, {address.state} {address.postalCode}
                        <br />
                        {address.country}
                      </p>
                      {address.phone ? (
                        <span className="text-muted-foreground pt-1 font-mono text-[11px] tracking-[0.06em] tabular-nums">
                          {address.phone}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <footer className="border-border flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4">
                    {!address.isDefault ? (
                      <button
                        type="button"
                        disabled={updateMutation.isPending}
                        onClick={() => handleSetDefault(address)}
                        className="text-foreground hover:text-primary cursor-pointer font-mono text-[11px] tracking-[0.08em] uppercase transition-colors disabled:opacity-40"
                      >
                        Set as Default
                      </button>
                    ) : (
                      <span />
                    )}

                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => openEditSheet(address)}
                        className="text-foreground hover:text-primary inline-flex cursor-pointer items-center gap-1.5 text-[13px] transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5 stroke-[1.5]" />
                        <span>Edit</span>
                      </button>

                      <AnimatePresence mode="wait" initial={false}>
                        {isConfirming ? (
                          <motion.div
                            key="confirm"
                            initial={{ opacity: 0, x: 4 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 4 }}
                            transition={{ duration: 0.14 }}
                            className="flex items-center gap-2.5"
                          >
                            <button
                              type="button"
                              disabled={deleteMutation.isPending}
                              onClick={() => handleDelete(address.id)}
                              className="text-destructive cursor-pointer text-[13px] font-medium underline-offset-4 hover:underline disabled:opacity-40"
                            >
                              Confirm Remove?
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmingDeleteId(null)}
                              className="text-muted-foreground hover:text-foreground cursor-pointer text-[12px]"
                            >
                              Cancel
                            </button>
                          </motion.div>
                        ) : (
                          <motion.button
                            key="remove"
                            type="button"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setConfirmingDeleteId(address.id)}
                            className="text-muted-foreground hover:text-destructive inline-flex cursor-pointer items-center gap-1.5 text-[13px] transition-colors"
                          >
                            <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                            <span>Remove</span>
                          </motion.button>
                        )}
                      </AnimatePresence>
                    </div>
                  </footer>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <AddressSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        editingAddress={editingAddress}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onSubmit={handleSave}
      />
    </motion.div>
  );
}
