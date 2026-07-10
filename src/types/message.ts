export type ExtensionMessage =
  | {
      type: "PING";
    }
  | {
      type: "PONG";
      message: string;
    };

export interface GroupMember {
  name: string;
  phoneNumber: string;
}
