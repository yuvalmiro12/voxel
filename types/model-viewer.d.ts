import type { CSSProperties, Ref } from 'react';

declare namespace React {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': {
        ref?: Ref<HTMLElement>;
        src?: string;
        alt?: string;
        style?: CSSProperties;
        className?: string;
        id?: string;
        'camera-controls'?: boolean | '';
        'auto-rotate'?: boolean | '';
        'auto-rotate-delay'?: string;
        'shadow-intensity'?: string;
        'shadow-softness'?: string;
        exposure?: string;
        'tone-mapping'?: string;
        'environment-image'?: string;
        ar?: boolean | '';
        'ar-modes'?: string;
        poster?: string;
        loading?: string;
        reveal?: string;
        onLoad?: () => void;
        onError?: (event: Event) => void;
        children?: never;
      };
    }
  }
}
