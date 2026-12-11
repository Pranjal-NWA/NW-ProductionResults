export interface ProductionResults {
  propId: string;
  clientId: string;
  testing: Partial<Record<"thrust" | "standardThrust" | "overallEfficiency" | "standardOverallEfficiency" | "maxVibrations" | "standardMaxVibrations", string | null>>;
  qa: Partial<Record<"bladeWeight" | "standardWeight" | "staticBalanced" | "standardBalanced" | "aesthetics" | "standardAesthetics", string | null>>;
}
