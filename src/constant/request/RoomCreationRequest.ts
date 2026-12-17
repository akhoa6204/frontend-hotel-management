export type RoomCreationRequest = {
  name: string;
  roomTypeId: number;
  floor?: number | null;
};
