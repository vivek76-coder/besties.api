import { Router } from "express";
import { addFriend, fetchFriends, friendSuggestion } from "../controller/friends.controller";

const friendRouter = Router()

friendRouter.post('/', addFriend)
friendRouter.post('/fetchFriends', fetchFriends)
friendRouter.get('/', friendSuggestion)

export default friendRouter 

