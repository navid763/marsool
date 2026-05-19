import { configureStore } from "@reduxjs/toolkit";
import { marsoolApi } from "./api";
import { storeSlice } from "./slices/store-slice";

export const store = configureStore({
    reducer: {
        store: storeSlice.reducer,

        [marsoolApi.reducerPath]: marsoolApi.reducer
    },

    middleware: (getDefaultMiddleware) => {
        return getDefaultMiddleware().concat(marsoolApi.middleware)
    }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;