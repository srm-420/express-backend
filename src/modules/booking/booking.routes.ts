
import {Router} from 'express';
import { controllers } from './booking.controller';
import authMiddleWare from '../../middleware/auth.middleware';


  export  const  router = Router();
   router.post('/',authMiddleWare('attendee','organizer'),controllers.createBookingController);
  
   router.get('/',authMiddleWare('attendee','organizer'),controllers.getAllbook);

   router.patch('/:id/cancel',authMiddleWare('attendee','organizer'),controllers.cancelBookingController);


export const Routes = {
    BookingRouter:router
}
