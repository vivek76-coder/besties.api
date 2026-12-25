import { Router } from "express";
import { addFriend, deleteFriend, fetchFriends, friendRequest, friendSuggestion, updateFriendStatus } from "../controller/friends.controller";

const friendRouter = Router()

friendRouter.post('/', addFriend)
friendRouter.get('/', fetchFriends)
friendRouter.get('/suggested', friendSuggestion)
friendRouter.get('/request', friendRequest)
friendRouter.delete('/:id', deleteFriend)
friendRouter.put('/:id', updateFriendStatus)

export default friendRouter 

