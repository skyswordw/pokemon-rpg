import { create } from 'zustand'

export type NotificationType = 'info' | 'success' | 'warning' | 'error'

export interface Notification {
  id: string
  message: string
  type: NotificationType
  duration?: number // ms, undefined = persistent
}

export type ModalType = 'confirm' | 'party' | 'bag' | 'save' | 'settings' | null

interface UIStoreState {
  notifications: Notification[]
  activeModal: ModalType
  modalData: unknown
  isMenuOpen: boolean
  isBagOpen: boolean
  selectedPartyIndex: number
  showFPS: boolean
}

interface UIStoreActions {
  pushNotification: (message: string, type?: NotificationType, duration?: number) => void
  dismissNotification: (id: string) => void
  openModal: (type: ModalType, data?: unknown) => void
  closeModal: () => void
  toggleMenu: () => void
  setMenuOpen: (open: boolean) => void
  setBagOpen: (open: boolean) => void
  setSelectedPartyIndex: (index: number) => void
  toggleFPS: () => void
}

type UIStore = UIStoreState & UIStoreActions

let notifCounter = 0

export const useUIStore = create<UIStore>()((set) => ({
  notifications: [],
  activeModal: null,
  modalData: null,
  isMenuOpen: false,
  isBagOpen: false,
  selectedPartyIndex: 0,
  showFPS: false,

  pushNotification: (message, type = 'info', duration = 3000) => {
    const id = `notif_${++notifCounter}`
    set(state => ({
      notifications: [...state.notifications, { id, message, type, duration }]
    }))
    if (duration) {
      setTimeout(() => {
        set(state => ({
          notifications: state.notifications.filter(n => n.id !== id)
        }))
      }, duration)
    }
  },

  dismissNotification: (id) =>
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== id)
    })),

  openModal: (type, data = null) =>
    set({ activeModal: type, modalData: data }),

  closeModal: () =>
    set({ activeModal: null, modalData: null }),

  toggleMenu: () =>
    set(state => ({ isMenuOpen: !state.isMenuOpen })),

  setMenuOpen: (open) =>
    set({ isMenuOpen: open }),

  setBagOpen: (open) =>
    set({ isBagOpen: open }),

  setSelectedPartyIndex: (index) =>
    set({ selectedPartyIndex: index }),

  toggleFPS: () =>
    set(state => ({ showFPS: !state.showFPS })),
}))
