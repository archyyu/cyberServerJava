export interface WeekPrice {
  ruleId: number;
  areaId: number;
  memberType: number;
  ignoreTime: number;
  startPrice: number;
  minCostPrice: number;
  price: string;
  gid: number;
}

export interface WeekPriceRequest {
  areaId: number;
  memberType: number;
  ignoreTime: number;
  startPrice: number;
  minCostPrice: number;
  price: string;
}

export interface WeekPriceResponse {
  ruleId: number;
  areaId: number;
  memberType: number;
  ignoreTime: number;
  startPrice: number;
  minCostPrice: number;
  price: string;
  gid: number;
}
