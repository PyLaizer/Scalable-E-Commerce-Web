"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Address } from "@/types/api";
import {
  ADDRESS_LABEL_PRESETS,
  addressSchema,
  type AddressInput,
} from "./schemas";

export interface AddressSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAddress: Address | null;
  isSubmitting: boolean;
  onSubmit: (values: AddressInput) => void;
}

const EMPTY_VALUES: AddressInput = {
  label: "HOME",
  recipientName: "",
  streetLine1: "",
  streetLine2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "United States",
  phone: "",
  isDefault: false,
};

export function AddressSheet({
  open,
  onOpenChange,
  editingAddress,
  isSubmitting,
  onSubmit,
}: AddressSheetProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = useForm<AddressInput>({
    resolver: zodResolver(addressSchema),
    defaultValues: EMPTY_VALUES,
  });

  const selectedLabel = useWatch({ control, name: "label" }) ?? "HOME";
  const isDefault = useWatch({ control, name: "isDefault" }) ?? false;

  useEffect(() => {
    if (!open) return;
    if (editingAddress) {
      reset({
        label: editingAddress.label || "HOME",
        recipientName: editingAddress.recipientName,
        streetLine1: editingAddress.streetLine1,
        streetLine2: editingAddress.streetLine2 ?? "",
        city: editingAddress.city,
        state: editingAddress.state,
        postalCode: editingAddress.postalCode,
        country: editingAddress.country,
        phone: editingAddress.phone ?? "",
        isDefault: editingAddress.isDefault,
      });
    } else {
      reset(EMPTY_VALUES);
    }
  }, [open, editingAddress, reset]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-[440px] justify-between overflow-hidden p-0"
      >
        <SheetHeader>
          <SheetTitle>
            {editingAddress ? "Edit Shipping Address" : "New Shipping Address"}
          </SheetTitle>
          <SheetDescription>
            Destination details for express atelier dispatch.
          </SheetDescription>
        </SheetHeader>

        <form
          id="kora-address-form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5"
        >
          {/* Interactive Label Pill Selector */}
          <div className="flex flex-col gap-1.5">
            <Label>ADDRESS LABEL</Label>
            <div
              className="flex flex-wrap items-center gap-2"
              role="radiogroup"
              aria-label="Address label"
            >
              {ADDRESS_LABEL_PRESETS.map((preset) => {
                const active = selectedLabel.toUpperCase() === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() =>
                      setValue("label", preset, { shouldValidate: true })
                    }
                    className={`cursor-pointer rounded-sm border px-3 py-1.5 font-mono text-[11px] tracking-[0.08em] uppercase transition-colors duration-150 ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-foreground hover:bg-card bg-transparent"
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="addr-recipient">RECIPIENT NAME</Label>
            <Input
              id="addr-recipient"
              placeholder="Elena Vance"
              aria-invalid={Boolean(errors.recipientName)}
              {...register("recipientName")}
            />
            {errors.recipientName ? (
              <p
                role="alert"
                className="text-destructive font-mono text-[11px] uppercase"
              >
                {errors.recipientName.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="addr-street1">STREET ADDRESS</Label>
            <Input
              id="addr-street1"
              placeholder="124 Greene Street"
              aria-invalid={Boolean(errors.streetLine1)}
              {...register("streetLine1")}
            />
            {errors.streetLine1 ? (
              <p
                role="alert"
                className="text-destructive font-mono text-[11px] uppercase"
              >
                {errors.streetLine1.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="addr-street2">APARTMENT / SUITE (OPTIONAL)</Label>
            <Input
              id="addr-street2"
              placeholder="Floor 3"
              {...register("streetLine2")}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="addr-city">CITY</Label>
              <Input
                id="addr-city"
                placeholder="New York"
                aria-invalid={Boolean(errors.city)}
                {...register("city")}
              />
              {errors.city ? (
                <p
                  role="alert"
                  className="text-destructive font-mono text-[11px] uppercase"
                >
                  {errors.city.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="addr-state">STATE / PROVINCE</Label>
              <Input
                id="addr-state"
                placeholder="NY"
                aria-invalid={Boolean(errors.state)}
                {...register("state")}
              />
              {errors.state ? (
                <p
                  role="alert"
                  className="text-destructive font-mono text-[11px] uppercase"
                >
                  {errors.state.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="addr-postal">POSTAL CODE</Label>
              <Input
                id="addr-postal"
                placeholder="10012"
                aria-invalid={Boolean(errors.postalCode)}
                {...register("postalCode")}
              />
              {errors.postalCode ? (
                <p
                  role="alert"
                  className="text-destructive font-mono text-[11px] uppercase"
                >
                  {errors.postalCode.message}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="addr-country">COUNTRY</Label>
              <Input
                id="addr-country"
                placeholder="United States"
                aria-invalid={Boolean(errors.country)}
                {...register("country")}
              />
              {errors.country ? (
                <p
                  role="alert"
                  className="text-destructive font-mono text-[11px] uppercase"
                >
                  {errors.country.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="addr-phone">PHONE NUMBER</Label>
            <Input
              id="addr-phone"
              type="tel"
              placeholder="+1 (212) 555-0199"
              {...register("phone")}
            />
          </div>

          {/* Custom Animated Architectural Toggle Switch */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <span className="text-foreground text-[13px]">
              Set as default shipping address
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isDefault}
              aria-label="Set as default shipping address"
              onClick={() => setValue("isDefault", !isDefault)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-sm border transition-colors duration-150 ${
                isDefault
                  ? "border-primary bg-primary"
                  : "border-border bg-card"
              }`}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
                className={`inline-block h-4 w-4 rounded-[2px] ${
                  isDefault
                    ? "bg-primary-foreground mr-0.5 ml-auto"
                    : "bg-muted-foreground ml-0.5"
                }`}
              />
            </button>
          </div>
        </form>

        {/* Sticky Sheet Footer */}
        <footer className="border-border bg-background flex items-center justify-end gap-3 border-t px-6 py-4">
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="kora-address-form"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin stroke-[1.5]" />
                <span>Saving...</span>
              </>
            ) : (
              "Save Address"
            )}
          </Button>
        </footer>
      </SheetContent>
    </Sheet>
  );
}
