

import {Router} from 'express';
import { eventConroller } from './event.controller';
import authMiddleWare from '../../middleware/auth.middleware';

function eventRouter(){
 const router = Router();

 router.post('/',authMiddleWare('organizer'),eventConroller.handleController);
 router.get('/',eventConroller.allEvent);
 router.get('/:id',eventConroller.getSingleEvents);
 router.patch('/:id',authMiddleWare('organizer'),eventConroller.updateEvent);
 router.delete('/:id',authMiddleWare('organizer'),eventConroller.deleteEventController);
 return router;

}

export default eventRouter;