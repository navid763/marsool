import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { ApiResponse, PaginatedData } from "@/src/types/api";
import { Store, Order } from "@prisma/client";
import { TrackOrderResponse, UserPublicProfile } from "@/src/types/api";
import { CreateOrderInput, UpdateOrderInput, UpdateUserInput } from "@/src/lib/zod/schema";

export interface GetOrdersParams {
    storeId: string;
    page?: number;
    limit?: number;
}
export type StoreSummary = Pick<Store, "id" | "name" | "handle" | "platform">;


export const marsoolApi = createApi({
    reducerPath: "marsoolApi",

    baseQuery: fetchBaseQuery({ baseUrl: "/" }),

    tagTypes: ["Orders", "Stores", "User"], //labels we use cache invalidation

    endpoints: (builder) => ({

        getStores: builder.query<StoreSummary[], void>({
            query: () => "api/stores",

            transformResponse: (res: ApiResponse<StoreSummary[]>) => {
                if (res.error) throw new Error(res.message);
                return res.data ?? [];
            },

            providesTags: ["Stores"],
        }),

        updateStore: builder.mutation<Store, { id: string; body: { name?: string; handle?: string; platform?: string } }>({
            query: ({ id, body }) => ({
                url: `/api/stores/${id}`,
                method: "PATCH",
                body,
            }),

            transformResponse: (res: ApiResponse<Store>) => {
                if (res.error) throw new Error(res.message);
                return res.data!;
            },

            invalidatesTags: ["Stores"],
        }),

        deleteStore: builder.mutation<void, { id: string }>({
            query: ({ id }) => ({
                url: `/api/stores/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: ["Stores", "Orders"],
        }),

        getOrders: builder.query<PaginatedData<Order>, GetOrdersParams>({
            query: ({ storeId, page = 1, limit = 15 }) =>
                `/api/orders?store-id=${storeId}&page=${page}&limit=${limit}`,

            transformResponse: (res: ApiResponse<PaginatedData<Order>>) => {
                if (res.error) throw new Error(res.message);
                return res.data!;
            },


            // The list tag means "all orders for any store". The object tag
            // { type: "Orders", id: storeId } means "orders for THIS store".
            // Providing both lets us invalidate either the whole list or just
            // one store's orders depending on what action was taken.

            providesTags: (result, error, { storeId }) => [
                "Orders",
                { type: "Orders", id: storeId },
            ]
        }),


        createOrder: builder.mutation<Order, CreateOrderInput>({

            query: (body) => ({
                url: "/api/orders",
                method: "POST",
                body,
            }),

            transformResponse: (res: ApiResponse<Order>) => {
                if (res.error) throw new Error(res.message);
                return res.data!;
            },


            // After creating an order, invalidate the orders for this store
            // so getOrders automatically refetches with the new item.
            invalidatesTags: (result, error, { storeId }) => [
                { type: "Orders", id: storeId },
            ]
        }),


        updateOrder: builder.mutation<Order, { id: string; storeId: string; body: UpdateOrderInput }>({

            query: ({ id, body }) => ({
                url: `/api/orders/${id}`,
                method: "PATCH",
                body,
            }),

            transformResponse: (res: ApiResponse<Order>) => {
                if (res.error) throw new Error(res.message);
                return res.data!;
            },

            // Invalidate only this store's order list after an update.
            invalidatesTags: (result, error, { storeId }) => [
                { type: "Orders", id: storeId },
            ],
        }),


        deleteOrder: builder.mutation<void, { id: string; storeId: string }>({
            query: ({ id }) => ({
                url: `/api/orders/${id}`,
                method: "DELETE",
            }),

            invalidatesTags: (result, error, { storeId }) => [
                { type: "Orders", id: storeId },
            ],
        }),

        getTrackOrder: builder.query<TrackOrderResponse, string>({
            query: (id) => `/api/track/${id}`,

            transformResponse: (res: ApiResponse<TrackOrderResponse>) => {
                if (res.error) throw new Error(res.message);
                return res.data!;
            },

            providesTags: (result, error, id) => [{ type: "Orders", id }],
        }),


        getUser: builder.query<UserPublicProfile, void>({
            query: () => "/api/user",

            transformResponse: (res: ApiResponse<UserPublicProfile>) => {
                if (res.error) throw new Error(res.message);
                return res.data!;
            },

            providesTags: ["User"]
        }),

        updateUser: builder.mutation<UserPublicProfile, UpdateUserInput>({
            query: (body) => ({
                url: "/api/user",
                method: "PATCH",
                body
            }),

            transformResponse: (res: ApiResponse<UserPublicProfile>) => {
                if (res.error) throw new Error(res.message);
                return res.data!;
            },

            invalidatesTags: ["User"]
        })
    })
});


export const {
    useGetStoresQuery,
    useUpdateStoreMutation,
    useDeleteStoreMutation,
    useGetOrdersQuery,
    useCreateOrderMutation,
    useUpdateOrderMutation,
    useDeleteOrderMutation,
    useGetTrackOrderQuery,
    useGetUserQuery,
    useUpdateUserMutation
} = marsoolApi;