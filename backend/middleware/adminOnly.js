const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({
      message: "Admin access is required to add candidates.",
    });
  }

  next();
};

export default adminOnly;
