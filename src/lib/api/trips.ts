import { request } from "./http";

/** How packed a saved trip is. The API serialises the enum as these strings. */
export type Pace = "Relaxed" | "Balanced" | "Packed";

/** A trip as the API returns it. Read only: the API has no create or update endpoint. */
export interface ApiTrip {
  id: number;
  destination: string;
  budget: number;
  currency: string;
  daysNumber: number;
  travellersCount: number;
  startDate: string;
  pace: Pace;
}

/** GET /trips */
export const listTrips = () => request<ApiTrip[]>("/trips");

/** GET /trips/{id} */
export const getTrip = (id: number) => request<ApiTrip>(`/trips/${id}`);
