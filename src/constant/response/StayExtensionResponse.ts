export interface StayExtensionRoomOption {
  id: number;
  name: string | null;
  status: string;
}

export interface StayExtensionPreview {
  bookingId: number;
  roomId: number;
  currentCheckOutDate: string;
  newCheckOutDate: string;
  extraNights: number;
  unitPrice: number;
  amount: number;
  currentRoomAvailable: boolean;
  conflict: { bookingCode: string; guestName: string; checkInDate: string } | null;
  alternatives: StayExtensionRoomOption[];
}

export interface StayExtensionRequest {
  checkOut: string;
  roomId?: number;
}
