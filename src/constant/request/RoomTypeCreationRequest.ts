export type RoomTypeCreationRequest = {
  name: string;
  description: string;
  capacity: number;
  basePrice: number;
  amenities: Array<string | number>;
  /** New image files, sent as multipart field "images". */
  images?: File[];
};
