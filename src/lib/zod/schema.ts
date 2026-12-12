import { z } from "zod";

// Store Schemas 

/**
 * Used by POST /api/stores
 * name is required; handle and platform are optional.
 */
export const CreateStoreSchema = z.object({
    name: z.string()
        .min(3, "نام فروشگاه باید حداقل 3 حرف باشد")
        .max(50, "نام فروشگاه نمی‌تواند بیشتر از 50 کاراکتر باشد"),

    handle: z.string()
        .max(40, "آیدی نمی‌تواند بیشتر از 40 کاراکتر باشد")
        .optional(),

    platform: z.enum(["INSTAGRAM", "TELEGRAM", "OTHER"]).optional(),
});


/**
 * Used by PATCH /api/stores/[id]
 * All fields optional — the user may update only what they want.
 * .partial() makes every field in the schema optional automatically.
 */
export const UpdateStoreSchema = CreateStoreSchema.partial();





// Order Schemas


const OrderStatusEnum = z.enum([
    "PENDING",
    "PROCESSING",
    "SHIPPED",
    "DELIVERED",
    "CANCELLED",
]);


/**
 * Used by POST /api/orders
 * customerPhone and storeId are the only truly required fields,
 * matching the Prisma schema where customerPhone is NOT NULL.
 */
export const CreateOrderSchema = z.object({
    customerPhone: z.string()
        .min(10, "شماره تلفن باید حداقل 10 رقم باشد")
        .max(12, "شماره تلفن نمی‌تواند بیشتر از 12 رقم باشد"),

    customerName: z.string()
        .max(50, "نام مشتری نمی‌تواند بیشتر از 50 کاراکتر باشد")
        .optional(),

    description: z.string()
        .max(300, "توضیحات نمی‌تواند بیشتر از 300 کاراکتر باشد")
        .optional(),

    // int() ensures no decimals, positive() ensures it's above zero.
    totalPrice: z.number()
        .int("قیمت باید عدد صحیح باشد")
        .positive("قیمت باید بیشتر از صفر باشد")
        .optional(),

    status: OrderStatusEnum.optional(),

    postalTrackingCode: z.string()
        .max(20, "کد رهگیری نمی‌تواند بیشتر از 20 کاراکتر باشد")
        .optional(),

    // storeId must be a valid UUID, matching how Prisma generates IDs.
    storeId: z.string().uuid("شناسه فروشگاه نامعتبر است"),
});

/**
 * Used by PATCH /api/orders/[id]
 * storeId is removed because you can't move an order to a different store.
 * Everything else is optional for partial updates.
 */
export const UpdateOrderSchema = CreateOrderSchema
    .omit({ storeId: true })  // strip storeId — not patchable
    .partial();                // make all remaining fields optional


// ─── Inferred Types ───────────────────────────────────────────────────────────
// z.infer lets TypeScript derive a type directly from the schema,
// so you don't need to manually keep a separate interface in sync.


export const UpdateUserSchema = z.object({
    name: z.string()
        .min(3, "نام باید حداقل 3 کاراکتر باشد")
        .max(40, "نام نمی‌تواند بیشتر از 40 کاراکتر باشد"),
});

export type CreateStoreInput = z.infer<typeof CreateStoreSchema>;
export type UpdateStoreInput = z.infer<typeof UpdateStoreSchema>;
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type UpdateOrderInput = z.infer<typeof UpdateOrderSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;