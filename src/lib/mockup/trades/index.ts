import type { Trade } from "../types";
import type { TradeConfig } from "./types";
import { electrical } from "./electrical";
import { hvac } from "./hvac";
import { plumbing } from "./plumbing";

export const tradeConfigs: Record<Trade, TradeConfig> = { plumbing, hvac, electrical };

export type { TradeConfig };
