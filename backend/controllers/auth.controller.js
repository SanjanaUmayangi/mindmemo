import User from '../models/User.js';
import { generateToken } from '../config/jwt.js';
import ErrorResponse from '../utils/errorResponse.js';

//sign in
export const register = async (req, res, next) => {
    const { username, password } = req.body;
    try
    {
        const user = await User.create({
            username,
            password
        });
        sendTokenResponse(user, 201, res);
    }
    catch (err)
    {
        next(err);
    }
};

// Login
export const login = async (req, res, next)=> {
    const { username, password} = req.body;
    if (!username || !password)
    {
        return next(new ErrorResponse('Please provide username and password', 400));
    }
    try
    {
        const user = await User.findOne({username}).select('+password');
        if(!user)
        {
            return next(new ErrorResponse('Invalid credentials', 401));
        }
        const isMatch = await user.matchPassword(password);
        if(!isMatch)
        {
            return next(new ErrorResponse('Invalid credentials',401))
        }
        sendTokenResponse(user, 200, res);
    }
    catch (err)
    {
        next(err);
    }
};

const sendTokenResponse = (user, statusCode, res) => {
    const token = generateToken(user.id);
    const options = {
        expires: new Date(Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000),
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production' // Set to true if using HTTPS
    };
    res
        .status(statusCode)
        .cookie('token', token, options)
        .json({
            success: true,
            token,
            user: {
                id: user._id,
                username: user.username
            }
        });
};

export const getMe = async (req, res, next) => {
    try
    {
        const user = await User.findById(req.user.id);
        res.status(200).json({
            success: true,
            data: user
        });
    }
    catch
    {
        next(err);
    }
};