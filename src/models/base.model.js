import mongoose from 'mongoose';

export const baseSchema = {
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // اختياري للسماح للعملاء بإنشاء ضمانات
  }
};

export const baseOptions = {
  timestamps: true
};

export const addOwnership = (schema) => {
  schema.add(baseSchema);
  
  // Add method to check if user can modify/delete the document
  schema.methods.canModify = function(userId, userRole) {
    return userRole === 'admin' || this.createdBy.equals(userId);
  };
};