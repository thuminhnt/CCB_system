import { Navigate, useSearchParams } from "react-router-dom";

/** @deprecated Dùng `/veterans?view=map` */
export function VeteransMapPage() {
  const [searchParams] = useSearchParams();
  const params = new URLSearchParams(searchParams);
  params.set("view", "map");
  const qs = params.toString();
  return <Navigate to={qs ? `/veterans?${qs}` : "/veterans?view=map"} replace />;
}
