export interface MemberType {
  typeId: number;
  typeName: string;
  discount: number;
  gid: number;
}

export interface MemberTypeRequest {
  typeName: string;
  discount: number;
}

export interface MemberTypeResponse {
  typeId: number;
  typeName: string;
  discount: number;
  gid: number;
}
