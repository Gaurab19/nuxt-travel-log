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
  description: string | null;
} & LatLongItem;
export type SidebarItem = {
  id: number;
  label: string;
  icon: string;
  href: string;
};
