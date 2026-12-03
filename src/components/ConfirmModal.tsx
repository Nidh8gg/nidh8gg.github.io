import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemeColors } from '../constants/theme';
import { themed } from '../utils/themeStyle';
import styles from './ConfirmModal.scss';

export interface ConfirmDialogRequest {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
}

interface ConfirmModalProps {
  request: ConfirmDialogRequest | null;
  colors: ThemeColors;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Стилизованное модальное окно подтверждения действия */
export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  request,
  colors,
  onCancel,
  onConfirm,
}) => {
  const isDark = colors.mode === 'dark';

  useEffect(() => {
    if (Platform.OS !== 'web' || !request || typeof window === 'undefined') {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [request, onCancel]);

  if (!request) return null;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable onPress={onCancel} style={styles.backdrop}>
        <Pressable
          onPress={(event) => event.stopPropagation()}
          style={[styles.dialog, themed(styles, isDark, 'dialog')]}
        >
          <View style={styles.header}>
            <View
              style={[styles.iconBadge, themed(styles, isDark, 'iconBadge')]}
            >
              <Ionicons
                name="alert-circle-outline"
                size={22}
                color={colors.danger}
              />
            </View>
            <Text style={[styles.title, themed(styles, isDark, 'title')]}>
              {request.title}
            </Text>
          </View>

          <Text style={[styles.message, themed(styles, isDark, 'message')]}>
            {request.message}
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={onCancel}
              style={[styles.button, themed(styles, isDark, 'cancelBtn')]}
            >
              <Text
                style={[
                  styles.buttonText,
                  themed(styles, isDark, 'cancelBtnText'),
                ]}
              >
                Отмена
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              style={[styles.button, themed(styles, isDark, 'confirmBtn')]}
            >
              <Text
                style={[
                  styles.buttonText,
                  themed(styles, isDark, 'confirmBtnText'),
                ]}
              >
                {request.confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};
