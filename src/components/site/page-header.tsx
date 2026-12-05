import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Title band at the top of every content page. */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="border-b bg-gradient-to-b from-secondary to-background">
      <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
        <h1 className="text-3xl font-bold tracking-tight text-balance text-primary md:text-4xl">{title}</h1>
        {intro ? <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{intro}</p> : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </div>
  );
}

/** Standard content width + vertical rhythm. */
export function PageBody({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-6xl space-y-12 px-4 py-10", className)}>{children}</div>;
}

export function SectionTitle({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="mb-4 text-2xl font-bold text-primary">
      {children}
    </h2>
  );
}
