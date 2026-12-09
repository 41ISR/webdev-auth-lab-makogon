import { create } from "zustand"
import { api } from "../api/api"

export const useItemStore = create((set) => ({
    items: [],
    getItems: async () => {
        const res = await api.getItems()
        set({items:res})
    }
}))