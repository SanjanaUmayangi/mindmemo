import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ErrorResponse from '../utils/errorResponse.js';

export const protect = async (req, res, next) => 
    {
        let token;

        // Check for token in headers
        if ( req.headers.authorization && 
             req.headers.authorization.startsWith('Bearer')
        )
        {
            token = req.headers.authorization.split(' ')[1];
        }
        // check fro token in cookies
        else if(req.cookies.token)
        {
            token = req.cookies.token;
        }

        // If no token, return error
        if (!token)
        {
            return next(new ErrorResponse('Not authorized to access this route', 401));
        }

        try
        {
            // veryfy the token
            const decode = jwt.verify(token, process.env.JWT_SECRET);
            // Find the logged in user
            req.user = await User.findById(decode.id);
            next();
        }
        catch (error)
        {
            return next(new ErrorResponse('Not authorized to access this route', 401));
        }
    };
