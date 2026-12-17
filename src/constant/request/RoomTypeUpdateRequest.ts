import type { RoomTypeCreationRequest } from "./RoomTypeCreationRequest";

export type RoomTypeUpdateRequest = Partial<RoomTypeCreationRequest> & {
  /** Existing image ids to keep; images not listed are removed. */
  imageIds?: number[];
};
