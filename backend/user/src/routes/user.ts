import express from "express";
import { loginUser, updateName, verifyUser } from "../controllers/user.js";
import { isAuth } from "../middleware/isAuth.js";
import { myProfile } from "../controllers/user.js";
import { getAllUsers } from "../controllers/user.js";
import { getAuser } from "../controllers/user.js";

const router = express.Router();

router.post('/login', loginUser);
router.post('/verify', verifyUser);
router.get('/me',isAuth, myProfile );
router.get('/user/all',isAuth, getAllUsers);
router.get('/user/:id', getAuser);
//router.post('/update/user',isAuth, updateName);
router.post('/update/profile', isAuth, updateName);

export default router; 