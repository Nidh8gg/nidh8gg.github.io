import { Alert, Platform } from 'react-native';

export interface ConfirmRequestPayload {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

type ConfirmHandler = (request: ConfirmRequestPayload) => void;

let registeredWebHandler: ConfirmHandler | null = null;

/** Регистрация встроенного модального обработчика подтверждения для веб-версии */
export function registerConfirmHandler(handler: ConfirmHandler | null): void {
  registeredWebHandler = handler;
}

/** Кроссплатформенное окно подтверждения действия */
export function confirmAction(
  title: string,
  message: string,
  onConfirm: () => void,
  confirmLabel = 'Удалить',
): void {
  if (Platform.OS === 'web') {
    if (registeredWebHandler) {
      registeredWebHandler({ title, message, confirmLabel, onConfirm });
      return;
    }

    const confirmed =
      typeof window !== 'undefined' && typeof window.confirm === 'function'
        ? window.confirm(`${title}\n\n${message}`)
        : true;
    if (confirmed) onConfirm();
    return;
  }

  Alert.alert(title, message, [
    { text: 'Отмена', style: 'cancel' },
    { text: confirmLabel, style: 'destructive', onPress: onConfirm },
  ]);
}
