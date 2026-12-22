import { BaseUrl } from "./utils";

// src/utils/getImageSrc.js
export default function getImageSrc(imagePath) {
  if (!imagePath) return "/placeholder-image.png";
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://"))
    return imagePath;
  // REACT_APP_API_HOST should be like "http://localhost:5000"
  const API_HOST = `${BaseUrl}`;
  return `${API_HOST}${imagePath}`;
}
