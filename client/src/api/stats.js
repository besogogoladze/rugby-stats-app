import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./client";

export const useStats = (params = {}) =>
  useQuery({
    queryKey: ["stats", params],
    queryFn: async () => (await api.get("/stats", { params })).data,
  });

export const useUpsertStat = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post("/stats", payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["players"] });
      qc.invalidateQueries({ queryKey: ["matches"] });
    },
  });
};

export const useDeleteStat = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/stats/${id}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["stats"] });
      qc.invalidateQueries({ queryKey: ["players"] });
      qc.invalidateQueries({ queryKey: ["matches"] });
    },
  });
};
