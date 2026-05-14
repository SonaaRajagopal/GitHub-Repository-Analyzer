export const isValidGitHubUrl = (url: string): boolean => {
  const githubUrlPattern = /^https:\/\/github\.com\/[^\/]+\/[^\/]+(?:\.git)?$/;
  return githubUrlPattern.test(url);
};

export const extractRepoInfo = (
  url: string
): { owner: string; repo: string } | null => {
  const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
  if (match) {
    return {
      owner: match[1],
      repo: match[2].replace(".git", ""),
    };
  }
  return null;
};

export const formatFileSize = (bytes: number): string => {
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;

  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }

  return `${size.toFixed(1)} ${units[unitIndex]}`;
};

export const sleep = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const sanitizeFilePath = (filePath: string): string => {
  return filePath.replace(/[<>:"|?*]/g, "_");
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + "...";
};
