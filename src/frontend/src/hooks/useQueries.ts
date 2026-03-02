import { useQuery } from "@tanstack/react-query";
import type { MenuItem } from "../backend.d";
import { useActor } from "./useActor";

export function useMenu() {
  const { actor, isFetching } = useActor();
  return useQuery<MenuItem[]>({
    queryKey: ["menu"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMenu();
    },
    enabled: !!actor && !isFetching,
    staleTime: 5 * 60 * 1000,
  });
}
