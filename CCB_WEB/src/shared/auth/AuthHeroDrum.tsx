import { useRef } from "react";
import { cn } from "@/lib/utils";
import { useAuthDrumMotion } from "@/shared/auth/useAuthDrumMotion";
import "./authDrum.css";

const DRUM_SVG_SRC = "/brand/drum.svg";

export type AuthHeroDrumVariant = "hero" | "stage";

type AuthHeroDrumProps = {
  variant?: AuthHeroDrumVariant;
  className?: string;
};

export function AuthHeroDrum({ variant = "hero", className }: AuthHeroDrumProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const unitRef = useRef<HTMLDivElement>(null);
  const ledRef = useRef<HTMLDivElement>(null);

  useAuthDrumMotion({ scopeRef, unitRef, ledRef });

  return (
    <div
      ref={scopeRef}
      className={cn("auth-drum", variant === "stage" ? "auth-drum--stage" : "auth-drum--hero", className)}
      aria-hidden="true"
    >
      <div className="auth-drum__wrap">
        <div ref={unitRef} className="auth-drum__unit">
          <div ref={ledRef} className="auth-drum__led" />
          <img
            className="auth-drum__img"
            src={DRUM_SVG_SRC}
            alt=""
            decoding="async"
            fetchPriority="high"
          />
        </div>
      </div>
    </div>
  );
}
