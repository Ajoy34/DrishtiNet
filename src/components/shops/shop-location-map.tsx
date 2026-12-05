"use client";

import dynamic from "next/dynamic";
import type { MapPoint } from "./shop-map";

const ShopMap = dynamic(() => import("./shop-map"), {
  ssr: false,
  loading: () => <div className="h-64 animate-pulse rounded-xl border bg-muted" />,
});

export function ShopLocationMap({ point, label }: { point: MapPoint; label: string }) {
  return <ShopMap points={[point]} label={label} className="h-64" />;
}
