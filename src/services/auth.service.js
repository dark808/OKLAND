import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import BlacklistToken from '../models/blacklist.token.model.js';

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

export const signup = async (userData) => {
  const user = await User.create(userData);
  const token = signToken(user._id);

  // Remove password from output
  user.password = undefined;

  return { user, token };
};

export const login = async (email, password) => {
  const user = await User.findOne({ email }).select('+password');
  
  if (!user || !(await user.comparePassword(password))) {
    throw new Error('Incorrect email or password');
  }

  const token = signToken(user._id);

  // Remove password from output
  user.password = undefined;

  return { user, token };
};

export const invalidateToken = async (token) => {
  await BlacklistToken.create({ token });
};