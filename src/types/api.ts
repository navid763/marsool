import type { OrderStatus } from "@prisma/client";

export type ApiResponse<T = null, D = unknown> =
    | {
        error: false;
        message: string;
        data?: T;
    }
    | {
        error: true;
        message: string;
        code: string;
        data?: T;
        details?: D;
    };

export type PaginatedData<T> = {
    items: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
};


export interface TrackOrderResponse {
    customerName?: string | null;
    status: OrderStatus;
    postalTrackingCode?: string | null;
    createdAt: string;
    updatedAt: string;
}


export type UserPublicProfile = {
    id: string;
    name: string | null;
    phone: string | null;
    email: string | null;
};