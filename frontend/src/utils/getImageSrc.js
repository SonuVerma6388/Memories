import { BaseUrl } from "./utils";

export default function getImageSrc(imagePath) {
  if (!imagePath) return "/placeholder-image.png";

  // Already a complete URL
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }

  // Remove trailing slash from BaseUrl and add leading slash to imagePath
  const apiHost = BaseUrl.replace(/\/+$/, "");
  const imageUrl = imagePath.startsWith("/") ? imagePath : `/${imagePath}`;

  return `${apiHost}${imageUrl}`;
}
