
import {Router} from 'express';
import userController from './register.controller';

 const routeHandler = () => {
    
      const router = Router();
      router.post('/signup', userController)

      return router;
}

export default routeHandler;