export function notFound(_req, res) {
  res.status(404).json({ message: "Route not found." });
}

export function errorHandler(err, _req, res, _next) {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ message: "Photo must be 2 MB or smaller." });
  }
  if (err.message === "INVALID_FILE_TYPE") {
    return res.status(400).json({ message: "Only JPG, PNG, or WEBP photos are allowed." });
  }
  const status = err.status || 500;
  const message = status === 500 ? "Something went wrong. Please try again." : err.message;
  if (status === 500) console.error(err);
  res.status(status).json({ message });
}
