import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface StoreState {
    activeStoreId: string | null;
}

const initialState: StoreState = {
    activeStoreId: null,
};


export const storeSlice = createSlice({
    name: "store",
    initialState,
    reducers: {
        setActiveStore: (state, action: PayloadAction<string>) => {
            state.activeStoreId = action.payload
        },

        clearActiveStore: (state) => {
            state.activeStoreId = null
        }
    }
});

export const { setActiveStore, clearActiveStore } = storeSlice.actions;
export default storeSlice.reducer;