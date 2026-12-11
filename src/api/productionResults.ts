import { request } from "./http";
import type { ProductionResults } from "../types/productionResults";

export function getProductionResult(propId: string, clientId: string) {
  const query = new URLSearchParams({ prop_id: propId.trim(), client_id: clientId.trim() });
  return request<ProductionResults>("/production-results?" + query, {}, true, "products");
}
