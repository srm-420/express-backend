
import express from 'express';
import cors from 'cors';
import  routeHandler  from './modules/auth/register/register.router';
import {router} from './modules/auth/login/login.routes';
import globalErrorHandler from './middleware/error.middleware';
import eventRouter from './modules/event/event.routes';
import type {Request,Response} from 'express';
import { Routes } from './modules/booking/booking.routes';

export const app = express();

app.use(express.json());

app.use(express.urlencoded({extended:true}));

app.use(cors({origin:'http://localhost:3000'}));

app.use('/api/v1/auth',routeHandler());

app.use('/api/v1/auth',router);

app.use('/api/v1/events',eventRouter());

app.use('/api/v1/bookings',Routes.BookingRouter);

app.use(globalErrorHandler);

app.use((req:Request,res:Response)=>{
   return res.status(404).json({
     success:false,
     message:"Route Not Found",
     errors:[
        {
            path:req.originalUrl,
            message:`Cannot ${req.method} ${req.originalUrl}`
        }
     ]
   })
})