export interface Member {
  memberId: number;
  account: string;
  memberName: string;
  phone: string;
  qq: string;
  sex: number;
  birthDay: string;
  baseBalance: number;
  awardBalance: number;
  cashBalance: number;
  onlineState: number;
  onlineMachine: string;
  onlineArea: string;
  lastUpdateDate: string;
  gid: number;
  memberType: number;
}

export interface MemberResponse {
  memberId: number;
  account: string;
  memberName: string;
  phone: string;
  qq: string;
  sex: number;
  baseBalance: number;
  awardBalance: number;
  cashBalance: number;
  onlineState: number;
  onlineMachine: string;
  onlineArea: string;
  gid: number;
  memberType: number;
}

export interface AddMemberRequest {
  account: string;
  memberName: string;
  password: string;
  phone: string;
  qq: string;
  sex: number;
  birthDay: string;
  memberType: number;
  baseBalance: number;
  awardBalance: number;
  cashBalance: number;
  gid: number;
}

export interface UpdateMemberRequest {
  memberId: number;
  memberName?: string;
  phone?: string;
  qq?: string;
  sex?: number;
  birthDay?: string;
  memberType?: number;
}

export interface ChargeRequest {
  memberId: number;
  baseBalance?: number;
  awardBalance?: number;
  cashBalance?: number;
}
