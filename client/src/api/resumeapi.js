import api from "./axios";

/**
 * Uploads a PDF resume file to extract structured sections for interview setup.
 * Leaves Content-Type unset so Axios/browser supplies the multipart boundary.
 */
export const parseResume = async (file) => {
  const token = localStorage.getItem("token");
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post("/api/resume/parse", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data.resume;
};

export default { parseResume };
