export interface GroupMember {
  name: string;
  phoneNumber: string;
}

export interface GroupMembers {
  group_name: string;
  members: GroupMember[];
}

export type GroupInfo =
  | { isGroup: false }
  | { isGroup: true; groupName: string; totalMember: number };
