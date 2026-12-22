import type { Toast, ToastVariant } from './Toast';

export function toastSuccess(title: string, message?: string, options?: Partial<Toast>) {
  return { variant: 'success' as ToastVariant, title, message, ...options };
}

export function toastError(title: string, message?: string, options?: Partial<Toast>) {
  return { variant: 'error' as ToastVariant, title, message, ...options };
}

export function toastWarning(title: string, message?: string, options?: Partial<Toast>) {
  return { variant: 'warning' as ToastVariant, title, message, ...options };
}

export function toastInfo(title: string, message?: string, options?: Partial<Toast>) {
  return { variant: 'info' as ToastVariant, title, message, ...options };
}