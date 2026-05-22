import TryCatch from "../config/TryCatch.js";
import { redisClient } from "../index.js";
import { getRabbitMQChannel } from "../config/rabbitmq.js";
import { User } from "../model/User.js";
import { generateToken } from "../config/generateToken.js";
import { AuthenticatedRequest } from "../middleware/isAuth.js";


// Login User - Generate OTP and send to email
export const loginUser = TryCatch(async (req, res) => {
    const { email } = req.body;

    const rateLimitKey = `otp:ratelimit:${email}`;
    const rateLimit = await redisClient.get(rateLimitKey);

    if (rateLimit) {
        return res.status(429).json({ message: "Too many requests. Please try again later." 
        });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpkey = `otp:${email}`;
    await redisClient.set(otpkey, otp, { EX: 300 }); // Store OTP with 5 minutes expiration
    
    await redisClient.set(rateLimitKey, "true", { EX: 60 }); // Fixed: Changed to string format
    // apply rate limit for 1 minute to prevent multiple OTP requests in a short time frame

    const message = {
        to: email,
        subject: "Your OTP Code",
        body: `<p>Your OTP code is <b>${otp}</b>. It will expire in 5 minutes. Fill it quick!</p>`, 
    }

    await getRabbitMQChannel("send-otp", message);
    res.json({ message: "OTP sent to email if it exists in our system." });
});


// Verify OTP and Login/Register User
export const verifyUser=TryCatch(async (req, res) => {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
        return res.status(400).json({ message: "Email and OTP are required." });
        return;
    }

    const otpkey = `otp:${email}`;
    const storedOtp = await redisClient.get(otpkey);
    if(!storedOtp || storedOtp !== otp){
        return res.status(400).json({ message: "Invalid or expired OTP." });
        return;
    }

    await redisClient.del(otpkey); // OTP is single-use, so delete it after verification.
    let user = await User.findOne({ email });
    if(!user){
        const name=email.slice(0,8);
        user = await User.create({ email, name }); //create email,name in user collection in monggodb if user with email not exists. This is the registration part. If user already exists, it will skip this and move to login part where it generates token for existing user.
    }

    const token = generateToken(user);
    res.json({ 
        message:"User verified successfully.",
        user,
        token,
     });

});

// myprofile
export const myProfile =TryCatch(async (req: AuthenticatedRequest, res) => {
    const user=req.user;
    res.json( user );
});


// update name and generate new token with updated user info
// this api does 3 things in 1 req update name in db , generate new jwt and send updated user +token back to client 
// export const updateName=TryCatch(async (req: AuthenticatedRequest, res) => {
//     const user=await User.findById(req.user?.id);//herer req.user is Logged-In user // find user by id from the authenticated request
//     // req.user?.id --> it optional chaining syntx: obj?.property --> if obj exists get property else return undefined without throwing error. Here it ensures that if req.user is undefined (which can happen if the token is invalid or expired), it won't throw an error when trying to access id, and instead will just return undefined. This adds a layer of safety to prevent runtime errors in case of authentication issues.
//     if(!user){  // if user not found, return 404
//         return res.status(404).json({ message: "User not found." });
//         //return;
//     }
    
//     user.name=req.body.name; // update name from request body
//     await user.save(); // save the updated user document
//     const token=generateToken(user); // generate a new token with updated user inf

//     res.json({
//         message:"Name updated successfully.",
//         user,
//         token,
// });
//  });

export const updateName = TryCatch(async (req: AuthenticatedRequest, res) => {
  const user = await User.findById(req.user?._id);

  if (!user) {
    res.status(404).json({
      message: "Please login",
    });
    return;
  }

  user.name = req.body.name;

  await user.save();

  const token = generateToken(user);

  res.json({
    message: "User Updated",
    user,
    token,
  });
});



// export const updateName = TryCatch(async (req: AuthenticatedRequest, res) => {
//     // Validate that req.user exists
//     if (!req.user || !req.user.id) {
//         return res.status(401).json({ message: "Unauthorized. Please login again." });
//     }

//     // Validate request body
//     if (!req.body.name || req.body.name.trim() === "") {
//         return res.status(400).json({ message: "Name is required." });
//     }

//     // Find user by id from the authenticated request
//     const user = await User.findById(req.user.id);
    
//     if (!user) {
//         return res.status(404).json({ message: "User not found." });
//     }
    
//     // Update name from request body (trim whitespace)
//     user.name = req.body.name.trim();
    
//     // Save the updated user document
//     await user.save();
    
//     // Generate a new token with updated user info
//     const token = generateToken(user);

//     res.json({
//         message: "Name updated successfully.",
//         user,
//         token,
//     });
// });

// get all users - for testing purpose only, not recommended for production as it can expose sensitive user data. In real application, you would want to implement proper authorization and pagination for such endpoints.
export const getAllUsers=TryCatch(async (req: AuthenticatedRequest, res) => {
    const users=await User.find(); //Queries MongoDB Fetches all user documents from the users collection

    res.json(users);
});


//t fetches ONE specific user from the database using the user’s ID sent in the URL
export const getAuser=TryCatch(async (req: AuthenticatedRequest, res) => {
    const user=await User.findById(req.params.id);

    res.json(user);

    //params =url parameter -->->"/users/:id-->GET /users/65a1f9c2e4a1234567890001
});