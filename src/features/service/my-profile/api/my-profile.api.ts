import api from "@/lib/api";

export const myProfileApi = {
  async getProfile(): Promise<any> {
    const res = await api.get<{ message?: string; data: any }>("/service-provider/get-my-profile");
    return res.data.data;
  },

  /** Upload a new logo or cover photo (multipart, stored on Cloudinary). */
  async uploadImage(kind: "logo" | "coverPhoto", file: File): Promise<any> {
    const formData = new FormData();
    formData.append(kind, file);
    const res = await api.patch<{ message?: string; data: any }>(
      "/service-provider/update-my-profile",
      formData,
      // The shared client defaults to JSON; let the browser set the multipart boundary.
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return res.data.data;
  },

  async updateProfile(profile: Record<string, unknown>): Promise<any> {
    const res = await api.patch<{ message?: string; data: any }>(
      "/service-provider/update-my-profile",
      profile
    );
    return res.data.data;
  },
};

export default myProfileApi;
