/**
 * Custom hook for displaying Toast notifications
 * Uses Shopify's App Bridge toast notifications
 */
export const useToast = () => {
  const showSuccess = (message: string, duration = 3000) => {
    if (typeof window !== "undefined" && window.shopify?.toast) {
      window.shopify.toast.show(message, {
        duration,
      });
    } else {
    }
  };

  const showError = (message: string, duration = 5000) => {
    if (typeof window !== "undefined" && window.shopify?.toast) {
      window.shopify.toast.show(message, {
        isError: true,
        duration,
      });
    } else {
      console.error("✗ Toast (error):", message);
    }
  };

  return { showSuccess, showError };
};

declare global {
  interface Window {
    shopify?: {
      toast: {
        show: (
          message: string,
          options?: {
            isError?: boolean;
            duration?: number;
            action?: string;
            onAction?: () => void;
            onDismiss?: () => void;
          }
        ) => void;
      };
    };
  }
}
