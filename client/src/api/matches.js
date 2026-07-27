import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./client";

export const useMatches = (teamId) =>
  useQuery({
    queryKey: ["matches", { teamId: teamId || "all" }],
    queryFn: async () => (await api.get("/matches", { params: teamId ? { team: teamId } : {} })).data,
  });

export const useMatch = (id) =>
  useQuery({
    queryKey: ["matches", id],
    queryFn: async () => (await api.get(`/matches/${id}`)).data,
    enabled: !!id,
  });

export const useCreateMatch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post("/matches", payload)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["matches"] });
      qc.invalidateQueries({ queryKey: ["teams"] });
    },
  });
};

export const useUpdateMatch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) => (await api.put(`/matches/${id}`, payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["matches"] }),
  });
};

export const useDeleteMatch = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/matches/${id}`)).data,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["matches"] });
      qc.invalidateQueries({ queryKey: ["teams"] });
    },
  });
};
