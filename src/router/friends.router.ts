import { Router } from "express";
import { addFriend, deleteFriend, fetchFriends, friendSuggestion } from "../controller/friends.controller";

const friendRouter = Router()

friendRouter.post('/', addFriend)
friendRouter.get('/fetch', fetchFriends)
friendRouter.get('/', friendSuggestion)
friendRouter.delete('/:id', deleteFriend)

export default friendRouter 

