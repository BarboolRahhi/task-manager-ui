import { cva, VariantProps } from 'class-variance-authority';

export const config = {
  baseUrl: 'http://localhost:8083/api',
};

export const bootstrapButtonVariants = cva(
  'btn', // Base class for all buttons
  {
    variants: {
      variant: {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        success: 'btn-success',
        danger: 'btn-danger',
        warning: 'btn-warning',
        info: 'btn-info',
        light: 'btn-light',
        dark: 'btn-dark',
        link: 'btn-link',
        outlinePrimary: 'btn-outline-primary',
        outlineSecondary: 'btn-outline-secondary',
        outlineSuccess: 'btn-outline-success',
        outlineDanger: 'btn-outline-danger',
        outlineWarning: 'btn-outline-warning',
        outlineInfo: 'btn-outline-info',
        outlineLight: 'btn-outline-light',
        outlineDark: 'btn-outline-dark',
      },
      size: {
        sm: 'btn-sm',
        lg: 'btn-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: undefined,
    },
  }
);
export type ButtonVariants = VariantProps<typeof bootstrapButtonVariants>;
