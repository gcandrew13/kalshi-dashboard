import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Account } from "@/lib/kalshi-types";

interface AccountState {
  // Available accounts from API
  accounts: Account[];
  defaultAccountId: string | null;

  // Selected accounts for filtering
  selectedAccountIds: string[];

  // Initialization and loading state
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  setAccounts: (accounts: Account[], defaultAccountId: string | null) => void;
  selectAccount: (accountId: string) => void;
  deselectAccount: (accountId: string) => void;
  toggleAccount: (accountId: string) => void;
  selectAllAccounts: () => void;
  clearAccountSelection: () => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAccountStore = create<AccountState>()(
  persist(
    (set, get) => ({
      // Initial state
      accounts: [],
      defaultAccountId: null,
      selectedAccountIds: [],
      isInitialized: false,
      isLoading: false,
      error: null,

      // Actions
      setAccounts: (accounts, defaultAccountId) => {
        const currentSelected = get().selectedAccountIds;
        // If no accounts are selected, select all new accounts
        const newSelected =
          currentSelected.length === 0
            ? accounts.map((a) => a.account_id)
            : currentSelected.filter((id) =>
                accounts.some((a) => a.account_id === id)
              );

        set({
          accounts,
          defaultAccountId,
          selectedAccountIds: newSelected.length > 0 ? newSelected : accounts.map((a) => a.account_id),
          isInitialized: true,
        });
      },

      selectAccount: (accountId) =>
        set((state) => ({
          selectedAccountIds: state.selectedAccountIds.includes(accountId)
            ? state.selectedAccountIds
            : [...state.selectedAccountIds, accountId],
        })),

      deselectAccount: (accountId) =>
        set((state) => ({
          selectedAccountIds: state.selectedAccountIds.filter(
            (id) => id !== accountId
          ),
        })),

      toggleAccount: (accountId) =>
        set((state) => {
          const isSelected = state.selectedAccountIds.includes(accountId);
          return {
            selectedAccountIds: isSelected
              ? state.selectedAccountIds.filter((id) => id !== accountId)
              : [...state.selectedAccountIds, accountId],
          };
        }),

      selectAllAccounts: () =>
        set((state) => ({
          selectedAccountIds: state.accounts.map((a) => a.account_id),
        })),

      clearAccountSelection: () =>
        set({ selectedAccountIds: [] }),

      setLoading: (isLoading) => set({ isLoading }),

      setError: (error) => set({ error }),
    }),
    {
      name: "kalshi-account-selection",
      partialize: (state) => ({
        selectedAccountIds: state.selectedAccountIds,
      }),
    }
  )
);

// Selector hooks
export const useSelectedAccounts = () => {
  const { accounts, selectedAccountIds } = useAccountStore();
  return accounts.filter((a) => selectedAccountIds.includes(a.account_id));
};

export const useAccountById = (accountId: string | undefined) => {
  const { accounts } = useAccountStore();
  if (!accountId) return null;
  return accounts.find((a) => a.account_id === accountId) || null;
};

export const useAccountColor = (accountId: string | undefined) => {
  const account = useAccountById(accountId);
  return account?.color || "#71717a"; // Default gray
};

// Helper to check if we're in multi-account mode (more than 1 account)
export const useIsMultiAccountMode = () => {
  const { accounts } = useAccountStore();
  return accounts.length > 1;
};

// Helper to get accounts that should be used for API calls
// Returns undefined if all accounts are selected (meaning fetch all)
// Returns array of account IDs if specific accounts are selected
export const useAccountsForQuery = () => {
  const { accounts, selectedAccountIds } = useAccountStore();

  // If all accounts are selected, we can fetch without account_id filter
  if (selectedAccountIds.length === accounts.length) {
    return undefined;
  }

  return selectedAccountIds;
};
