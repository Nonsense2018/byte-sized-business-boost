import { useEffect, useRef, useCallback } from "react";

declare global {
  interface Window {
    grecaptcha: {
      ready: (cb: () => void) => void;
      render: (container: HTMLElement, options: {
        sitekey: string;
        callback: (token: string) => void;
        "expired-callback"?: () => void;
        theme?: "light" | "dark";
        size?: "normal" | "compact";
      }) => number;
      reset: (widgetId: number) => void;
      getResponse: (widgetId: number) => string;
    };
  }
}

interface ReCaptchaProps {
  onVerify: (token: string) => void;
  onExpire?: () => void;
  theme?: "light" | "dark";
  size?: "normal" | "compact";
}

const SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY || "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

export default function ReCaptcha({ onVerify, onExpire, theme = "light", size = "normal" }: ReCaptchaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<number | null>(null);
  const renderedRef = useRef(false);

  const handleVerify = useCallback((token: string) => {
    onVerify(token);
  }, [onVerify]);

  const handleExpire = useCallback(() => {
    onExpire?.();
  }, [onExpire]);

  useEffect(() => {
    if (renderedRef.current || !containerRef.current) return;

    const renderWidget = () => {
      if (!containerRef.current || renderedRef.current) return;
      renderedRef.current = true;
      try {
        widgetIdRef.current = window.grecaptcha.render(containerRef.current, {
          sitekey: SITE_KEY,
          callback: handleVerify,
          "expired-callback": handleExpire,
          theme,
          size,
        });
      } catch (e) {
        renderedRef.current = false;
      }
    };

    const g = window.grecaptcha;
    if (g && typeof g.render === "function") {
      g.ready(renderWidget);
    } else {
      const interval = setInterval(() => {
        const gc = window.grecaptcha;
        if (gc && typeof gc.render === "function") {
          clearInterval(interval);
          gc.ready(renderWidget);
        }
      }, 200);
      return () => clearInterval(interval);
    }
  }, [handleVerify, handleExpire, theme, size]);

  useEffect(() => {
    return () => {
      renderedRef.current = false;
      widgetIdRef.current = null;
    };
  }, []);

  return <div ref={containerRef} data-testid="recaptcha-widget" />;
}
