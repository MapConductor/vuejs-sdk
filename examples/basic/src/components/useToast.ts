import { shallowRef } from 'vue';

export interface ToastMessage {
  id: number;
  text: string;
}

let toastIdCounter = 0;

/** The React example's useToast: `<Toast :messages="messages" @dismiss="dismissToast" />`. */
export function useToast() {
  const messages = shallowRef<ToastMessage[]>([]);

  const showToast = (text: string) => {
    const id = ++toastIdCounter;
    messages.value = [...messages.value, { id, text }];
  };

  const dismissToast = (id: number) => {
    messages.value = messages.value.filter(message => message.id !== id);
  };

  return { messages, showToast, dismissToast };
}
