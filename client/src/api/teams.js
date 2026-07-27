import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./client";

export const useTeams = () =>
  useQuery({
    queryKey: ["teams"],
    queryFn: async () => (await api.get("/teams")).data,
  });

export const useTeam = (id) =>
  useQuery({
    queryKey: ["teams", id],
    queryFn: async () => (await api.get(`/teams/${id}`)).data,
    enabled: !!id,
  });

export const useTeamStats = (id) =>
  useQuery({
    queryKey: ["teams", id, "stats"],
    queryFn: async () => (await api.get(`/teams/${id}/stats`)).data,
    enabled: !!id,
  });

export const useCreateTeam = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => (await api.post("/teams", payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });
};

export const useUpdateTeam = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }) => (await api.put(`/teams/${id}`, payload)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });
};

export const useDeleteTeam = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => (await api.delete(`/teams/${id}`)).data,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["teams"] }),
  });
};

export const useUploadTeamLogo = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, file }) => {
      const formData = new FormData();
      formData.append("logo", file);
      return (
        await api.post(`/teams/${id}/logo`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        })
      ).data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["teams"] });
    },
  });
};
