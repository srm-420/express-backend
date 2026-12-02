

import Router from 'express';
import loginHandler from './login.controller';

export const router = Router();

 router.post('/login',loginHandler);



