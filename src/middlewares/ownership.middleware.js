export const checkDeletePermission = (Model) => async (req, res, next) => {
  try {
    const resource = await Model.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({
        status: 'error',
        message: 'Resource not found'
      });
    }

    // Admin can delete anything
    if (req.user.role === 'admin') {
      return next();
    }

    // Customer can only delete their own records
    if (resource.createdBy.equals(req.user._id)) {
      return next();
    }

    return res.status(403).json({
      status: 'error',
      message: 'You do not have permission to delete this resource'
    });
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'Error checking delete permissions'
    });
  }
};