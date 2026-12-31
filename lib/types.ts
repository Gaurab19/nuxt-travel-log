import type { UserWithId } from "./auth";

declare module "h3" {
  // An interface, because only interfaces merge with the one h3 declares.
  // eslint-disable-next-line ts/consistent-type-definitions
  interface H3EventContext {
    user?: UserWithId;
  }
}
export type LatLongItem = {
  lat: number;
  long: number;
};
export type MapPoint = {
  id: number;
  label: string;
  visited: boolean;
} & LatLongItem;
export type SidebarItem = {
  id: number;
  label: string;
  icon: string;
  href: string;
};
export type Visit = {
  id: number;
  name: string;
  description: string | null;
  startDate: string;
  endDate: string;
};
export type Place = LatLongItem & {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  visits: Visit[];
};
export type SearchResult = LatLongItem & {
  id: number;
  name: string;
  detail: string;
};
